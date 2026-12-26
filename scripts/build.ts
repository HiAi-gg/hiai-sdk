import { cpSync, existsSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const distDir = join(root, 'dist');

rmSync(distDir, { recursive: true, force: true });

const entrypoints = [
	'src/index.ts',
	'src/machine.ts',
	'src/contract.ts',
	'src/contracts/index.ts',
	'src/contracts/geo.ts',
	'src/client-unified.ts',
	'src/server-unified.ts',
	'src/testing.ts',
];

const result = await Bun.build({
	entrypoints,
	outdir: 'dist',
	root: 'src',
	target: 'node',
	format: 'esm',
	splitting: true,
	packages: 'external',
	sourcemap: 'linked',
});

if (!result.success) {
	for (const log of result.logs) {
		console.error(log);
	}
	process.exit(1);
}

const tsc = Bun.spawnSync({
	cmd: ['bunx', 'tsc', '-p', 'tsconfig.build.json'],
	stdout: 'inherit',
	stderr: 'inherit',
});

if (tsc.exitCode !== 0) {
	process.exit(tsc.exitCode ?? 1);
}

// Ship SQL migration asset next to compiled CRM helper
cpSync(join(root, 'src/site-server/crm.sql'), join(distDir, 'site-server/crm.sql'));

// Verify zero test files leaked into dist/
function walk(dir: string): string[] {
	const out: string[] = [];
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const full = join(dir, entry.name);
		if (entry.isDirectory()) out.push(...walk(full));
		else out.push(full);
	}
	return out;
}

const files = existsSync(distDir) ? walk(distDir) : [];
const testFiles = files.filter((f) => /\.test\.(ts|js|d\.ts)$/.test(f));
if (testFiles.length > 0) {
	console.error('Refusing build: test files found in dist/:', testFiles);
	process.exit(1);
}

console.log(`Built @hiai-gg/hiai-sdk dist/ (${files.length} files, 0 test files).`);
