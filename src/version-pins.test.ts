import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import fixtures from "../fixtures/contract.fixtures.json";
import {
	PACKAGE_NAME,
	PACKAGE_VERSION,
	PROJECT_MACHINE_CONTRACT_VERSION,
	RELEASE_GIT_TAG,
	RELEASE_GITHUB_PIN,
	classifyContractPin,
	createProjectMachineClient,
	isAllowedContractPin,
	schemaVersion,
} from "./index";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as {
	name: string;
	version: string;
};
const lockText = readFileSync(join(root, "bun.lock"), "utf8");

describe("wire versus package version pins", () => {
	test("wire 0.1.0 is distinct from package 1.8.0", () => {
		expect(schemaVersion).toBe("0.1.0");
		expect(PROJECT_MACHINE_CONTRACT_VERSION).toBe("0.1.0");
		expect(PACKAGE_VERSION).toBe("1.8.0");
		expect(pkg.version).toBe(PACKAGE_VERSION);
		expect(pkg.name).toBe(PACKAGE_NAME);
		expect(PROJECT_MACHINE_CONTRACT_VERSION).not.toBe(PACKAGE_VERSION);
		expect(fixtures.contractVersion).toBe("0.1.0");
		expect(fixtures.packageVersion).toBe("1.8.0");
		expect(RELEASE_GIT_TAG).toBe("v1.8.0");
		expect(RELEASE_GITHUB_PIN).toBe("github:HiAi-gg/hiai-sdk#v1.8.0");
	});

	test("this package lockfile is paired with package.json", () => {
		expect(lockText.includes('"lockfileVersion"')).toBe(true);
		expect(lockText.includes(PACKAGE_NAME)).toBe(true);
	});

	test("release tag pin is immutable; floating refs are refused", () => {
		expect(classifyContractPin(RELEASE_GITHUB_PIN)).toBe("release-tag");
		expect(isAllowedContractPin(RELEASE_GITHUB_PIN)).toBe(true);
		expect(classifyContractPin("file:../hiai-sdk")).toBe("dev-file");
		expect(classifyContractPin("file:../project-machine-contract")).toBe("dev-file");
		expect(classifyContractPin("file:../../../project-machine-contract")).toBe("dev-file");
		expect(
			classifyContractPin(
				"github:HiAi-gg/project-machine-contract#f0bfc22eeefb6b16004dd6bd5129059a046bf3e9",
			),
		).toBe("immutable-sha");
		expect(isAllowedContractPin("github:HiAi-gg/project-machine-contract#f0bfc22eeefb6b16004dd6bd5129059a046bf3e9")).toBe(
			true,
		);
		expect(classifyContractPin("github:HiAi-gg/project-machine-contract#main")).toBe("forbidden-float");
		expect(classifyContractPin("github:HiAi-gg/project-machine-contract")).toBe("forbidden-float");
		expect(classifyContractPin("^0.1.3")).toBe("forbidden-float");
		expect(classifyContractPin("latest")).toBe("forbidden-float");
		expect(isAllowedContractPin("github:HiAi-gg/project-machine-contract#main")).toBe(false);
	});

	test("discover negotiates wire version, not package version", async () => {
		const calls: string[] = [];
		const client = createProjectMachineClient({
			baseUrl: "http://127.0.0.1:9",
			fetch: (async (input: RequestInfo | URL) => {
				calls.push(String(input));
				return new Response(
					JSON.stringify({
						projectId: "webs",
						contractVersion: "0.9.9",
						environment: "dev",
						availability: "up",
						operations: [],
					}),
					{ status: 200, headers: { "content-type": "application/json" } },
				);
			}) as unknown as typeof fetch,
		});
		await expect(client.discover()).rejects.toThrow(/protocol version is incompatible/);
		expect(calls[0]).toContain("/api/v1/project-capabilities");

		const matching = createProjectMachineClient({
			baseUrl: "http://127.0.0.1:9",
			fetch: (async () =>
				new Response(
					JSON.stringify({
						projectId: "webs",
						contractVersion: "0.1.0",
						environment: "dev",
						availability: "up",
						operations: [],
					}),
					{ status: 200, headers: { "content-type": "application/json" } },
				)) as unknown as typeof fetch,
		});
		const caps = await matching.discover();
		expect(caps.contractVersion).toBe(PROJECT_MACHINE_CONTRACT_VERSION);
		expect(caps.contractVersion).not.toBe(PACKAGE_VERSION);
	});

	test("src ships one contract module; types.ts is a re-export", () => {
		const types = readFileSync(join(root, "src/types.ts"), "utf8");
		expect(types).toContain('export * from "./contract"');
		expect(types).not.toMatch(/export type ApprovalBinding\s*=/);
		const srcFiles = ["contract.ts", "client.ts", "index.ts", "mock.ts", "store.ts", "types.ts"];
		for (const file of srcFiles) {
			readFileSync(join(root, "src", file), "utf8");
		}
	});
});
