import { createProjectMachineClient, pollUntilTerminal, ProjectMachineClientError } from "@hiai-gg/hiai-sdk/client";
import type { OperationRequest, ProjectCapabilities } from "@hiai-gg/hiai-sdk/contract";

// These responses are local fixtures: the example never contacts a real project.
const capabilities: ProjectCapabilities = {
  projectId: "example",
  contractVersion: "0.1.0",
  environment: "dev",
  availability: "up",
  operations: [{ id: "articles.list", implemented: true }],
};
const accepted = {
  operationId: "op-example",
  status: "accepted" as const,
  idempotencyKey: "example-key",
  acceptedAt: new Date(0).toISOString(),
};
const completed = { ...accepted, status: "succeeded" as const, completedAt: new Date(1).toISOString(), result: { count: 3 } };
const fixtures: Response[] = [Response.json(capabilities), Response.json(accepted), Response.json(completed)];
const client = createProjectMachineClient({
  baseUrl: "https://example.invalid",
  fetch: (async () => {
    const response = fixtures.shift();
    if (!response) throw new TypeError("simulated network failure after submit");
    return response;
  }) as unknown as typeof fetch,
});

const discovery = await client.discover();
console.log("available operations:", discovery.operations.map((op) => op.id));
const request = {
  operation: "articles.list",
  projectId: "example",
  environment: "dev",
  resource: { type: "collection", id: "articles" },
  revision: "head",
  action: "list",
  payload: {},
  idempotencyKey: "example-key",
} satisfies OperationRequest;
const submitted = await client.submit(request);
if ("http" in submitted) {
  console.log("request rejected:", submitted.http, submitted.error.code);
} else {
  const outcome = await pollUntilTerminal(client, submitted.operationId);
  console.log(outcome.kind === "terminal" ? outcome.receipt.status : outcome.message);
}

// HTTP refusals remain RejectedOperation values and preserve the HTTP status.
const deniedClient = createProjectMachineClient({
  baseUrl: "https://example.invalid",
  fetch: (async () => Response.json({ error: { code: "forbidden", message: "approval required" } }, { status: 403 })) as unknown as typeof fetch,
});
const refusal = await deniedClient.submit(request);
if ("http" in refusal) console.log("operation refused:", refusal.http, refusal.error.code);

// Ambiguous network failure after submit: keep the same idempotency key and verify
// through discovery/polling; never retry the POST with a fresh key.
try {
  await client.submit(request);
} catch (error) {
  if (error instanceof ProjectMachineClientError && error.kind === "network") {
    console.log("submit outcome is unknown; retain example-key for reconciliation");
  }
}
