import {
  PROJECT_MACHINE_CONTRACT_VERSION2,
  PROJECT_CAPABILITIES_PATH2,
  OPERATIONS_PATH2,
  operationReceiptPath2,
  bearerAuthorizationHeader2,
  isRejected2,
  isTerminalReceipt2,
  isProjectCapabilities2,
  isOperationReceipt2,
  DEFAULT_PUBLIC_VERIFY_POLICY2,
  parsePublicVerifySitePolicy2,
  urlMatchesParsedSite2,
  isAllowedPublicVerifyUrl2,
  assessPublicArticleTranslation2,
  resolvePublicTranslationVerifyUrl2
} from "./chunk-r5zbn94v.js";

// src/public-verification.ts
async function fetchAnonymousPublicArticle2(url, opts) {
  const policy = { ...DEFAULT_PUBLIC_VERIFY_POLICY2, ...opts?.policy };
  if (opts?.site) {
    const parsed = parsePublicVerifySitePolicy2(opts.site);
    if (!parsed)
      return { ok: false, reason: "site_policy_invalid" };
    let target;
    try {
      target = new URL(url);
    } catch {
      return { ok: false, reason: "host_not_allowlisted" };
    }
    if (!urlMatchesParsedSite2(target, parsed))
      return { ok: false, reason: "host_not_allowlisted" };
  } else if (!isAllowedPublicVerifyUrl2(url, policy.allowHosts)) {
    return { ok: false, reason: "host_not_allowlisted" };
  }
  const fetchImpl = opts?.fetch ?? fetch;
  const controller = new AbortController;
  const timer = setTimeout(() => controller.abort(), policy.timeoutMs);
  try {
    const res = await fetchImpl(url, {
      method: "GET",
      redirect: "error",
      headers: { accept: "application/json" },
      signal: controller.signal
    });
    if (res.type === "opaqueredirect" || res.status >= 300 && res.status < 400) {
      await res.body?.cancel().catch(() => {
        return;
      });
      return { ok: false, status: res.status, reason: "redirect_denied" };
    }
    const buf = await res.arrayBuffer();
    if (buf.byteLength > policy.maxBytes)
      return { ok: false, status: res.status, reason: "response_too_large" };
    if (!res.ok)
      return { ok: false, status: res.status, reason: "http_not_ok" };
    const text = new TextDecoder().decode(buf);
    let json;
    try {
      json = JSON.parse(text);
    } catch {
      return { ok: false, status: res.status, reason: "not_json" };
    }
    return { ok: true, status: res.status, json };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (/abort/i.test(message))
      return { ok: false, reason: "timeout" };
    if (/redirect/i.test(message))
      return { ok: false, reason: "redirect_denied" };
    return { ok: false, reason: "fetch_failed" };
  } finally {
    clearTimeout(timer);
  }
}
async function verifyPublicArticleTranslation2(input) {
  const resolved = resolvePublicTranslationVerifyUrl2({
    publicBaseUrl: input.publicBaseUrl,
    articleId: input.articleId,
    targetLocale: input.targetLocale,
    allowHosts: input.policy?.allowHosts,
    site: input.site
  });
  if (!resolved.ok)
    return resolved;
  const fetched = await fetchAnonymousPublicArticle2(resolved.url, {
    fetch: input.fetch,
    policy: input.policy,
    site: input.site
  });
  if (!fetched.ok || !fetched.json) {
    return { ok: false, url: resolved.url, reason: fetched.reason ?? "public_get_failed" };
  }
  const assessed = assessPublicArticleTranslation2({
    json: fetched.json,
    articleId: input.articleId,
    targetLocale: input.targetLocale,
    sourceLocale: input.sourceLocale,
    revision: input.revision,
    sourceArticleRevision: input.sourceArticleRevision,
    site: input.site,
    canonicalOrigin: input.site?.canonicalOrigin,
    articleHtmlPath: input.site?.articleHtmlPath
  });
  if (!assessed.ok)
    return { ok: false, url: resolved.url, reason: assessed.reason };
  return {
    ok: true,
    url: resolved.url,
    locale: assessed.locale,
    revision: assessed.revision,
    articleId: assessed.articleId,
    sourceArticleRevision: assessed.sourceArticleRevision
  };
}

// src/client.ts
class ProjectMachineClientError2 extends Error {
  kind;
  httpStatus;
  name = "ProjectMachineClientError";
  constructor(kind, message, httpStatus) {
    super(message);
    this.kind = kind;
    this.httpStatus = httpStatus;
  }
}
function jsonError(code, message) {
  return { code, message };
}
function isProjectError(value) {
  if (!value || typeof value !== "object" || Array.isArray(value))
    return false;
  const e = value;
  const codes = ["unsupported", "forbidden", "unauthorized", "unavailable", "invalid_input", "not_found", "conflict", "approval_required", "approval_stale", "conflict_revision", "internal"];
  return typeof e.code === "string" && codes.includes(e.code) && typeof e.message === "string";
}
function requestSignal(options, defaultTimeoutMs) {
  const controller = new AbortController;
  let timedOut = false;
  const timeoutMs = options?.timeoutMs ?? defaultTimeoutMs;
  const timer = timeoutMs > 0 ? setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs) : undefined;
  const external = options?.signal;
  const abort = () => controller.abort(external?.reason);
  if (external?.aborted)
    abort();
  else
    external?.addEventListener("abort", abort, { once: true });
  return { signal: controller.signal, didTimeout: () => timedOut, cleanup: () => {
    if (timer !== undefined)
      clearTimeout(timer);
    external?.removeEventListener("abort", abort);
  } };
}
function normalizeRequestError(error, state) {
  if (state.didTimeout())
    return new ProjectMachineClientError2("timeout", "Project Machine request timed out");
  if (error instanceof ProjectMachineClientError2)
    return error;
  if (state.signal.aborted)
    return new ProjectMachineClientError2("aborted", "Project Machine request was cancelled");
  return new ProjectMachineClientError2("network", "Project Machine request failed");
}
async function readJson(res, state) {
  let text;
  try {
    text = await res.text();
  } catch (error) {
    throw normalizeRequestError(error, state);
  }
  if (!text.trim())
    throw new ProjectMachineClientError2("invalid_response", "Project Machine returned an empty response", res.status);
  try {
    return JSON.parse(text);
  } catch {
    throw new ProjectMachineClientError2("invalid_response", "Project Machine returned invalid JSON", res.status);
  }
}
async function readErrorJson(res, state) {
  try {
    const text = await res.text();
    return text.trim() ? JSON.parse(text) : undefined;
  } catch (error) {
    if (state.signal.aborted)
      throw normalizeRequestError(error, state);
    return;
  }
}
function rejection(body, status, fallback) {
  const candidate = body && typeof body === "object" && "error" in body ? body.error : undefined;
  return { error: isProjectError(candidate) ? candidate : jsonError(fallback, `HTTP ${status}`), http: status };
}
function validateCapabilities(body) {
  if (!body || typeof body !== "object" || Array.isArray(body) || !("contractVersion" in body) || body.contractVersion !== PROJECT_MACHINE_CONTRACT_VERSION2) {
    throw new ProjectMachineClientError2("version_mismatch", "Project Machine protocol version is incompatible");
  }
  if (!isProjectCapabilities2(body))
    throw new ProjectMachineClientError2("invalid_response", "Project Machine returned invalid capabilities");
  return body;
}
function validateReceipt(body, status) {
  if (!isOperationReceipt2(body))
    throw new ProjectMachineClientError2("invalid_response", "Project Machine returned an invalid operation receipt", status);
  return body;
}
function createProjectMachineClient2(opts) {
  const fetchImpl = opts.fetch ?? fetch;
  const base = opts.baseUrl.replace(/\/$/, "");
  const timeoutMs = opts.timeoutMs ?? 1e4;
  function headers() {
    const h = { accept: "application/json", "content-type": "application/json" };
    if (opts.credential)
      h.Authorization = bearerAuthorizationHeader2(opts.credential);
    return h;
  }
  async function getJson(url, options) {
    const state = requestSignal(options, timeoutMs);
    try {
      const res = await fetchImpl(url, { headers: headers(), signal: state.signal });
      if (!res.ok)
        return { res, body: await readErrorJson(res, state) };
      return { res, body: await readJson(res, state) };
    } catch (error) {
      throw normalizeRequestError(error, state);
    } finally {
      state.cleanup();
    }
  }
  return {
    async discover(options) {
      const { res, body } = await getJson(`${base}${PROJECT_CAPABILITIES_PATH2}`, options);
      if (!res.ok)
        throw new ProjectMachineClientError2("http", `Project Machine discover failed (HTTP ${res.status})`, res.status);
      return validateCapabilities(body);
    },
    async submit(req, options) {
      const state = requestSignal(options, timeoutMs);
      let res;
      let body;
      try {
        res = await fetchImpl(`${base}${OPERATIONS_PATH2}`, { method: "POST", headers: headers(), body: JSON.stringify(req), signal: state.signal });
        body = res.ok ? await readJson(res, state) : await readErrorJson(res, state);
      } catch (error) {
        throw normalizeRequestError(error, state);
      } finally {
        state.cleanup();
      }
      if (!res.ok)
        return rejection(body, res.status, "internal");
      return validateReceipt(body, res.status);
    },
    async poll(operationId, options) {
      const { res, body } = await getJson(`${base}${operationReceiptPath2(operationId)}`, options);
      if (!res.ok)
        return rejection(body, res.status, "not_found");
      return validateReceipt(body, res.status);
    }
  };
}
async function pollUntilTerminal2(transport, operationId, opts) {
  const timeoutMs = opts?.timeoutMs ?? 5000;
  const intervalMs = opts?.intervalMs ?? 25;
  const now = opts?.now ?? Date.now;
  const sleep = opts?.sleep ?? ((ms) => new Promise((resolve) => setTimeout(resolve, ms)));
  const deadline = now() + timeoutMs;
  let lastReceipt;
  while (now() < deadline && !opts?.signal?.aborted) {
    const remaining = Math.max(1, deadline - now());
    try {
      const polled = await transport.poll(operationId, { signal: opts?.signal, timeoutMs: remaining });
      if (isRejected2(polled)) {
        if (polled.http !== 429 && polled.http < 500)
          throw new ProjectMachineClientError2("http", `Project Machine poll failed (HTTP ${polled.http})`, polled.http);
      } else {
        lastReceipt = polled;
        if (isTerminalReceipt2(polled.status))
          return { kind: "terminal", receipt: polled };
      }
    } catch (error) {
      if (error instanceof ProjectMachineClientError2) {
        if (error.kind === "aborted")
          break;
        if (error.kind === "timeout") {
          if (now() >= deadline)
            break;
        } else if (error.kind !== "network" || now() >= deadline)
          throw error;
      } else
        throw error;
    }
    if (opts?.signal?.aborted)
      break;
    await sleep(Math.min(intervalMs, Math.max(0, deadline - now())));
  }
  return { kind: "unknown", reason: "client_stopped_waiting", operationId, lastReceipt, message: "operation state unknown / verification required" };
}

export { fetchAnonymousPublicArticle2, verifyPublicArticleTranslation2, ProjectMachineClientError2, createProjectMachineClient2, pollUntilTerminal2 };

//# debugId=00CE4E9D7BD0BF7264756E2164756E21
//# sourceMappingURL=chunk-t60p2zbf.js.map
