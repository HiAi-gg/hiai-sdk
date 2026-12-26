import { describe, expect, test } from "bun:test";
import * as root from "./index";
import * as contract from "./contract";
import * as client from "./client";
import * as server from "./server";
import * as serverUnified from "./server-unified";
import * as clientUnified from "./client-unified";
import * as contracts from "./contracts/index";
import * as testing from "./testing";
describe("package entry points", () => {
  test("keeps the root API while exposing focused subpaths", () => {
    expect(root.createProjectMachineClient).toBe(client.createProjectMachineClient);
    expect(root.PROJECT_MACHINE_CONTRACT_VERSION).toBe(contract.PROJECT_MACHINE_CONTRACT_VERSION);
    expect(root.signApprovalBinding).toBe(server.signApprovalBinding);
    expect(root.fixtureApproval).toBe(testing.fixtureApproval);
  });
  test("keeps crypto, env access, and fixtures out of contract/client imports", () => {
    expect(contract).not.toHaveProperty("signApprovalBinding");
    expect(contract).not.toHaveProperty("approvalProofSecretsFromEnv");
    expect(client).not.toHaveProperty("FIXTURE_APPROVAL_PROOF_SECRET");
  });
  test("keeps webs-store/1 server client, HS256 signer, and CRM outbox strictly out of browser bundles", () => {
    expect(serverUnified).toHaveProperty("createAdminIntegrationClient");
    expect(serverUnified).toHaveProperty("signWebsServiceToken");
    expect(serverUnified).toHaveProperty("enqueueCrm");
    expect(serverUnified).toHaveProperty("enqueueTourRequest");
    expect(clientUnified).not.toHaveProperty("createAdminIntegrationClient");
    expect(clientUnified).not.toHaveProperty("signWebsServiceToken");
    expect(clientUnified).not.toHaveProperty("enqueueCrm");
    expect(clientUnified).not.toHaveProperty("enqueueTourRequest");
    expect(contracts).not.toHaveProperty("createAdminIntegrationClient");
    expect(contracts).not.toHaveProperty("signWebsServiceToken");
    expect(contracts).not.toHaveProperty("enqueueCrm");
  });
});
