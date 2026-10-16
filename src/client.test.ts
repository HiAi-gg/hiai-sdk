import { describe, expect, test } from "bun:test";
import { createProjectMachineClient, pollUntilTerminal, ProjectMachineClientError } from "./client";
import { isRejected } from "./contract";
import type { OperationReceipt, OperationRequest } from "./contract";
const receipt = (status: OperationReceipt["status"], error?: OperationReceipt["error"]): OperationReceipt => ({
  operationId: "op-1", status, idempotencyKey: "key-1", acceptedAt: new Date(0).toISOString(), ...(error ? { error } : {}),
});
describe("hiai-sdk client", () => {
  test("requires a ratified discovery version", async () => {
    const client = createProjectMachineClient({ baseUrl: "https://machine.test", fetch: (async () => Response.json({ projectId: "p1", contractVersion: "0.9.0", operations: [] })) as unknown as typeof fetch });
    await expect(client.discover()).rejects.toMatchObject({ kind: "version_mismatch" });
  });
  test("rejects malformed success receipts without exposing their bodies", async () => {
    const client = createProjectMachineClient({ baseUrl: "https://machine.test", fetch: (async () => new Response("{bad-json")) as unknown as typeof fetch });
    await expect(client.poll("op-1")).rejects.toMatchObject({ kind: "invalid_response" });
  });
  test("rejects malformed capabilities and receipts at runtime", async () => {
    const invalidCapabilities = createProjectMachineClient({ baseUrl: "https://machine.test", fetch: (async () => Response.json({
      projectId: "p1", contractVersion: "0.1.0", environment: "dev", availability: "maybe", operations: [],
    })) as unknown as typeof fetch });
    await expect(invalidCapabilities.discover()).rejects.toMatchObject({ kind: "invalid_response" });
    const invalidTranslations = createProjectMachineClient({ baseUrl: "https://machine.test", fetch: (async () => Response.json({
      projectId: "p1", contractVersion: "0.1.0", environment: "dev", availability: "up", operations: [],
      articleTranslations: { sourceLocales: "en", targetLocales: ["ru"] },
    })) as unknown as typeof fetch });
    await expect(invalidTranslations.discover()).rejects.toMatchObject({ kind: "invalid_response" });
    const invalidReceipt = createProjectMachineClient({ baseUrl: "https://machine.test", fetch: (async () => Response.json({ status: "completed" })) as unknown as typeof fetch });
    await expect(invalidReceipt.poll("op-1")).rejects.toMatchObject({ kind: "invalid_response" });
  });
  test("preserves HTTP rejections and does not retry POST", async () => {
    let calls = 0;
    const client = createProjectMachineClient({ baseUrl: "https://machine.test", fetch: (async () => { calls += 1; return new Response("", { status: 401 }); }) as unknown as typeof fetch });
    const result = await client.submit({ operation: "x", idempotencyKey: "same" } as OperationRequest);
    expect(isRejected(result)).toBe(true);
    expect(result).toMatchObject({ http: 401 });
    expect(calls).toBe(1);
  });
  test("times out one HTTP request", async () => {
    const client = createProjectMachineClient({ baseUrl: "https://machine.test", timeoutMs: 5, fetch: (async (_input: RequestInfo | URL, init?: RequestInit) => new Promise((_resolve, reject) => init?.signal?.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")), { once: true }))) as unknown as typeof fetch });
    await expect(client.discover()).rejects.toMatchObject({ kind: "timeout" });
  });
  test("never retries a submit after an ambiguous network error", async () => {
    let submits = 0;
    const client = createProjectMachineClient({ baseUrl: "https://machine.test", fetch: (async () => { submits += 1; throw new TypeError("network down"); }) as unknown as typeof fetch });
    await expect(client.submit({ operation: "articles.publish", idempotencyKey: "same-key" } as OperationRequest)).rejects.toMatchObject({ kind: "network" });
    expect(submits).toBe(1);
  });
  test("treats failed receipts with an error as terminal", async () => {
    const receipts = [receipt("accepted"), receipt("failed", { code: "internal", message: "write failed" })];
    const result = await pollUntilTerminal({ poll: async () => receipts.shift()! }, "op-1", { sleep: async () => {} });
    expect(result).toMatchObject({ kind: "terminal", receipt: { status: "failed" } });
  });
  test("returns conflict as a terminal receipt and preserves the last receipt on cancellation", async () => {
    const conflict = await pollUntilTerminal({ poll: async () => receipt("conflict", { code: "conflict", message: "stale" }) }, "op-1");
    expect(conflict).toMatchObject({ kind: "terminal", receipt: { status: "conflict" } });
    const controller = new AbortController();
    const unknown = await pollUntilTerminal({ poll: async () => { controller.abort(); return receipt("processing"); } }, "op-1", { signal: controller.signal });
    expect(unknown).toMatchObject({ kind: "unknown", operationId: "op-1", lastReceipt: { status: "processing" } });
  });
  test("retries transient poll failures and stops on permanent rejection", async () => {
    let attempts = 0;
    const transport = { poll: async () => ++attempts === 1 ? { error: { code: "unavailable" as const, message: "later" }, http: 503 } : receipt("succeeded") };
    const result = await pollUntilTerminal(transport, "op-1", { sleep: async () => {} });
    expect(result).toMatchObject({ kind: "terminal", receipt: { status: "succeeded" } });
    expect(attempts).toBe(2);
    const unauthorized = { poll: async () => ({ error: { code: "unauthorized" as const, message: "redacted" }, http: 401 }) };
    await expect(pollUntilTerminal(unauthorized, "op-1", { sleep: async () => {} })).rejects.toBeInstanceOf(ProjectMachineClientError);
  });
});
