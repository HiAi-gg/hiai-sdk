import {
 type OperationReceipt, type OperationRequest, type ProjectCapabilities, type ProjectError,
 type ProjectMachineTransport, type ClientPollOutcome,
 PROJECT_CAPABILITIES_PATH, PROJECT_MACHINE_CONTRACT_VERSION, bearerAuthorizationHeader,
 isOperationReceipt, isProjectCapabilities, isRejected, isTerminalReceipt,
 operationReceiptPath, OPERATIONS_PATH,
} from "./contract";
export { fetchAnonymousPublicArticle, verifyPublicArticleTranslation } from "./public-verification";

export type { ProjectMachineRequestOptions } from "./contract";
import type { ProjectMachineRequestOptions } from "./contract";
export type ProjectMachineClientOptions = {
 readonly baseUrl: string;
 /** Opaque service credential. Callers pass a secretRef-resolved value; never log it. */
 readonly credential?: string;
 readonly fetch?: typeof fetch;
 /** Per-request timeout. Defaults to 10 seconds. */
 readonly timeoutMs?: number;
};
export type ProjectMachineClientErrorKind = "network" | "timeout" | "aborted" | "invalid_response" | "version_mismatch" | "http";
export class ProjectMachineClientError extends Error {
 readonly name = "ProjectMachineClientError";
 constructor(readonly kind: ProjectMachineClientErrorKind, message: string, readonly httpStatus?: number) {
  super(message);
 }
}
function jsonError(code: ProjectError["code"], message: string): ProjectError { return { code, message }; }
function isProjectError(value: unknown): value is ProjectError {
 if (!value || typeof value !== "object" || Array.isArray(value)) return false;
 const e = value as Record<string, unknown>;
 const codes: readonly string[] = ["unsupported", "forbidden", "unauthorized", "unavailable", "invalid_input", "not_found", "conflict", "approval_required", "approval_stale", "conflict_revision", "internal"];
 return typeof e.code === "string" && codes.includes(e.code) && typeof e.message === "string";
}
function requestSignal(options: ProjectMachineRequestOptions | undefined, defaultTimeoutMs: number): {
 signal: AbortSignal; cleanup: () => void; didTimeout: () => boolean
} {
 const controller = new AbortController();
 let timedOut = false;
 const timeoutMs = options?.timeoutMs ?? defaultTimeoutMs;
 const timer = timeoutMs > 0 ? setTimeout(() => { timedOut = true; controller.abort(); }, timeoutMs) : undefined;
 const external = options?.signal;
 const abort = () => controller.abort(external?.reason);
 if (external?.aborted) abort();
 else external?.addEventListener("abort", abort, { once: true });
 return { signal: controller.signal, didTimeout: () => timedOut, cleanup: () => {
  if (timer !== undefined) clearTimeout(timer);
  external?.removeEventListener("abort", abort);
 } };
}
function normalizeRequestError(error: unknown, state: ReturnType<typeof requestSignal>): ProjectMachineClientError {
 if (state.didTimeout()) return new ProjectMachineClientError("timeout", "Project Machine request timed out");
 if (error instanceof ProjectMachineClientError) return error;
 if (state.signal.aborted) return new ProjectMachineClientError("aborted", "Project Machine request was cancelled");
 return new ProjectMachineClientError("network", "Project Machine request failed");
}
async function readJson(res: Response, state: ReturnType<typeof requestSignal>): Promise<unknown> {
 let text: string;
 try { text = await res.text(); } catch (error) { throw normalizeRequestError(error, state); }
 if (!text.trim()) throw new ProjectMachineClientError("invalid_response", "Project Machine returned an empty response", res.status);
 try { return JSON.parse(text) as unknown; }
 catch { throw new ProjectMachineClientError("invalid_response", "Project Machine returned invalid JSON", res.status); }
}
async function readErrorJson(res: Response, state: ReturnType<typeof requestSignal>): Promise<unknown> {
 try {
  const text = await res.text();
  return text.trim() ? JSON.parse(text) as unknown : undefined;
 } catch (error) {
  if (state.signal.aborted) throw normalizeRequestError(error, state);
  return undefined;
 }
}
function rejection(body: unknown, status: number, fallback: ProjectError["code"]): { error: ProjectError; http: number } {
 const candidate = body && typeof body === "object" && "error" in body ? (body as { error?: unknown }).error : undefined;
 return { error: isProjectError(candidate) ? candidate : jsonError(fallback, `HTTP ${status}`), http: status };
}
function validateCapabilities(body: unknown): ProjectCapabilities {
 if (!body || typeof body !== "object" || Array.isArray(body) || !("contractVersion" in body) || (body as { contractVersion?: unknown }).contractVersion !== PROJECT_MACHINE_CONTRACT_VERSION) {
  throw new ProjectMachineClientError("version_mismatch", "Project Machine protocol version is incompatible");
 }
 if (!isProjectCapabilities(body)) throw new ProjectMachineClientError("invalid_response", "Project Machine returned invalid capabilities");
 return body;
}
function validateReceipt(body: unknown, status: number): OperationReceipt {
 if (!isOperationReceipt(body)) throw new ProjectMachineClientError("invalid_response", "Project Machine returned an invalid operation receipt", status);
 return body;
}

export function createProjectMachineClient(opts: ProjectMachineClientOptions): ProjectMachineTransport {
 const fetchImpl = opts.fetch ?? fetch;
 const base = opts.baseUrl.replace(/\/$/, "");
 const timeoutMs = opts.timeoutMs ?? 10_000;
 function headers(): HeadersInit {
  const h: Record<string, string> = { accept: "application/json", "content-type": "application/json" };
  if (opts.credential) h.Authorization = bearerAuthorizationHeader(opts.credential);
  return h;
 }
 async function getJson(url: string, options?: ProjectMachineRequestOptions): Promise<{ res: Response; body: unknown }> {
  const state = requestSignal(options, timeoutMs);
  try {
   const res = await fetchImpl(url, { headers: headers(), signal: state.signal });
   if (!res.ok) return { res, body: await readErrorJson(res, state) };
   return { res, body: await readJson(res, state) };
  } catch (error) { throw normalizeRequestError(error, state); }
  finally { state.cleanup(); }
 }
 return {
  async discover(options?: ProjectMachineRequestOptions) {
   const { res, body } = await getJson(`${base}${PROJECT_CAPABILITIES_PATH}`, options);
   if (!res.ok) throw new ProjectMachineClientError("http", `Project Machine discover failed (HTTP ${res.status})`, res.status);
   return validateCapabilities(body);
  },
  async submit(req: OperationRequest, options?: ProjectMachineRequestOptions) {
   const state = requestSignal(options, timeoutMs);
   let res: Response;
   let body: unknown;
   try {
    res = await fetchImpl(`${base}${OPERATIONS_PATH}`, { method: "POST", headers: headers(), body: JSON.stringify(req), signal: state.signal });
    body = res.ok ? await readJson(res, state) : await readErrorJson(res, state);
   } catch (error) { throw normalizeRequestError(error, state); }
   finally { state.cleanup(); }
   if (!res.ok) return rejection(body, res.status, "internal");
   return validateReceipt(body, res.status);
  },
  async poll(operationId: string, options?: ProjectMachineRequestOptions) {
   const { res, body } = await getJson(`${base}${operationReceiptPath(operationId)}`, options);
   if (!res.ok) return rejection(body, res.status, "not_found");
   return validateReceipt(body, res.status);
  },
 };
}

export async function pollUntilTerminal(
 transport: Pick<ProjectMachineTransport, "poll">,
 operationId: string,
 opts?: { timeoutMs?: number; intervalMs?: number; now?: () => number; sleep?: (ms: number) => Promise<void>; signal?: AbortSignal },
): Promise<ClientPollOutcome> {
 const timeoutMs = opts?.timeoutMs ?? 5_000;
 const intervalMs = opts?.intervalMs ?? 25;
 const now = opts?.now ?? Date.now;
 const sleep = opts?.sleep ?? ((ms: number) => new Promise((resolve) => setTimeout(resolve, ms)));
 const deadline = now() + timeoutMs;
 let lastReceipt: OperationReceipt | undefined;
 while (now() < deadline && !opts?.signal?.aborted) {
  const remaining = Math.max(1, deadline - now());
  try {
   const polled = await transport.poll(operationId, { signal: opts?.signal, timeoutMs: remaining });
   if (isRejected(polled)) {
    if (polled.http !== 429 && polled.http < 500) throw new ProjectMachineClientError("http", `Project Machine poll failed (HTTP ${polled.http})`, polled.http);
   } else {
    lastReceipt = polled;
    if (isTerminalReceipt(polled.status)) return { kind: "terminal", receipt: polled };
   }
  } catch (error) {
   if (error instanceof ProjectMachineClientError) {
    if (error.kind === "aborted") break;
    if (error.kind === "timeout") {
     if (now() >= deadline) break;
    } else if (error.kind !== "network" || now() >= deadline) throw error;
   } else throw error;
  }
  if (opts?.signal?.aborted) break;
  await sleep(Math.min(intervalMs, Math.max(0, deadline - now())));
 }
 return { kind: "unknown", reason: "client_stopped_waiting", operationId, lastReceipt, message: "operation state unknown / verification required" };
}
