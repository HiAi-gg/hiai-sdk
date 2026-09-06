import {
	type OperationReceipt,
	type OperationRequest,
	type ProjectCapabilities,
	type ProjectError,
	type ProjectMachineTransport,
	PROJECT_CAPABILITIES_PATH,
	bearerAuthorizationHeader,
	operationReceiptPath,
	OPERATIONS_PATH,
	schemaVersion,
} from "./contract";

export type ProjectMachineClientOptions = {
	readonly baseUrl: string;
	/** Opaque service credential. Callers pass a secretRef-resolved value; never log it. */
	readonly credential?: string;
	readonly fetch?: typeof fetch;
};

function jsonError(code: ProjectError["code"], message: string, http: number): { error: ProjectError; http: number } {
	return { error: { code, message }, http };
}

export function createProjectMachineClient(opts: ProjectMachineClientOptions): ProjectMachineTransport {
	const fetchImpl = opts.fetch ?? fetch;
	const base = opts.baseUrl.replace(/\/$/, "");

	function headers(): HeadersInit {
		const h: Record<string, string> = { accept: "application/json", "content-type": "application/json" };
		if (opts.credential) h.Authorization = bearerAuthorizationHeader(opts.credential);
		return h;
	}

	return {
		async discover() {
			const res = await fetchImpl(`${base}${PROJECT_CAPABILITIES_PATH}`, { headers: headers() });
			if (!res.ok) {
				throw new Error(`discover failed (${res.status})`);
			}
			const body = (await res.json()) as ProjectCapabilities;
			if (body.contractVersion && body.contractVersion !== schemaVersion) {
				throw new Error(`unexpected contractVersion ${body.contractVersion}`);
			}
			return body;
		},
		async submit(req: OperationRequest) {
			const res = await fetchImpl(`${base}${OPERATIONS_PATH}`, {
				method: "POST",
				headers: headers(),
				body: JSON.stringify(req),
			});
			const body = (await res.json()) as OperationReceipt | { error?: ProjectError };
			if (!res.ok) {
				const error = "error" in body && body.error ? body.error : jsonError("internal", `HTTP ${res.status}`, res.status).error;
				return { error, http: res.status };
			}
			return body as OperationReceipt;
		},
		async poll(operationId: string) {
			const res = await fetchImpl(`${base}${operationReceiptPath(operationId)}`, { headers: headers() });
			const body = (await res.json()) as OperationReceipt | { error?: ProjectError };
			if (!res.ok) {
				const error = "error" in body && body.error ? body.error : jsonError("not_found", `HTTP ${res.status}`, res.status).error;
				return { error, http: res.status };
			}
			return body as OperationReceipt;
		},
	};
}
