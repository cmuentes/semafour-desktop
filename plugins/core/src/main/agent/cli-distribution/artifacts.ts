import path from "node:path";
import { fileURLToPath } from "node:url";

/** Semafour CLI builds staged from the sibling checkout, one native target at a time. */

export const KILO_CLI_VERSION = "7.8.28";

const SEMAFOUR_BUILD = `KILO_VERSION=${KILO_CLI_VERSION} bun run --cwd packages/opencode build -- --single  (from the semafour checkout)`;

export interface KiloCliArtifact {
	readonly target: string;
	readonly packageName: string;
	readonly platform: NodeJS.Platform;
	readonly arch: NodeJS.Architecture;
	readonly executable: "semafour" | "semafour.exe";
}

export const KILO_CLI_ARTIFACTS = [
	{
		target: "darwin-arm64",
		packageName: "@kilocode/cli-darwin-arm64",
		platform: "darwin",
		arch: "arm64",
		executable: "semafour",
	},
	{
		target: "windows-arm64",
		packageName: "@kilocode/cli-windows-arm64",
		platform: "win32",
		arch: "arm64",
		executable: "semafour.exe",
	},
	{
		target: "windows-x64-baseline",
		packageName: "@kilocode/cli-windows-x64-baseline",
		platform: "win32",
		arch: "x64",
		executable: "semafour.exe",
	},
	{
		target: "linux-x64-baseline",
		packageName: "@kilocode/cli-linux-x64-baseline",
		platform: "linux",
		arch: "x64",
		executable: "semafour",
	},
	{
		target: "linux-arm64",
		packageName: "@kilocode/cli-linux-arm64",
		platform: "linux",
		arch: "arm64",
		executable: "semafour",
	},
] as const satisfies readonly KiloCliArtifact[];

export function getKiloCliArtifact(
	platform: NodeJS.Platform = process.platform,
	arch: NodeJS.Architecture = process.arch,
): KiloCliArtifact {
	const artifact = KILO_CLI_ARTIFACTS.find(
		(candidate) => candidate.platform === platform && candidate.arch === arch,
	);
	if (!artifact) {
		throw new Error(`Semafour CLI is not configured for ${platform}/${arch}.`);
	}
	return artifact;
}

export function semafourCliPackageDirectory(
	artifact: KiloCliArtifact,
	env: NodeJS.ProcessEnv = process.env,
): string {
	const configured = env.SEMAFOUR_CLI_DIST?.trim();
	const distRoot = configured
		? path.resolve(configured)
		: fileURLToPath(
				new URL("../../../../../../../semafour/packages/opencode/dist/", import.meta.url),
			);
	const packageDirectory = path.join(distRoot, artifact.packageName);
	// #region agent log
	fetch("http://127.0.0.1:7793/ingest/125cbbd3-7272-4d26-be3b-9e53954e5c0d", {
		method: "POST",
		headers: { "Content-Type": "application/json", "X-Debug-Session-Id": "e20036" },
		body: JSON.stringify({
			sessionId: "e20036",
			runId: "pre-fix",
			hypothesisId: "A",
			location: "artifacts.ts:semafourCliPackageDirectory",
			message: "resolved CLI package directory",
			data: {
				configured: configured ?? null,
				distRoot,
				packageDirectory,
				packageName: artifact.packageName,
				importMetaUrl: import.meta.url,
			},
			timestamp: Date.now(),
		}),
	}).catch(() => {});
	// #endregion
	return packageDirectory;
}

export function missingSemafourCliMessage(packageDirectory: string): string {
	return `Semafour CLI is not built at ${packageDirectory}. Build it with: ${SEMAFOUR_BUILD}`;
}
