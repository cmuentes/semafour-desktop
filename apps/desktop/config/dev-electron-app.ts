import { spawnSync } from "node:child_process";
import {
	cpSync,
	existsSync,
	mkdirSync,
	readdirSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import path from "node:path";

import type { AppIdentity } from "./app-identity.js";

export interface DevElectronDistOptions {
	readonly platform: NodeJS.Platform;
	readonly sourceDist: string;
	readonly cacheDir: string;
	readonly identity: AppIdentity;
	readonly sign?: (appPath: string) => void;
}

export function prepareDevElectronDist(options: DevElectronDistOptions): string | undefined {
	if (options.platform !== "darwin") return undefined;
	const sourcePlist = readFileSync(
		path.join(options.sourceDist, "Electron.app", "Contents", "Info.plist"),
		"utf8",
	);
	const version = /<key>CFBundleShortVersionString<\/key>\s*<string>([^<]*)<\/string>/.exec(
		sourcePlist,
	)?.[1];
	const stamp = `${options.identity.productName}\n${options.identity.appBundleId}\n${version ?? ""}\n`;
	const stampPath = path.join(options.cacheDir, "identity.txt");
	const brandedApp = path.join(options.cacheDir, "Electron.app");
	if (!(
		existsSync(stampPath) &&
		readFileSync(stampPath, "utf8") === stamp &&
		existsSync(brandedApp)
	)) {
		rmSync(options.cacheDir, { recursive: true, force: true });
		mkdirSync(options.cacheDir, { recursive: true });
		copyDist(options.sourceDist, options.cacheDir);
		brandApp(brandedApp, options.identity);
		(options.sign ?? signApp)(brandedApp);
		writeFileSync(stampPath, stamp);
	}
	return options.cacheDir;
}

function brandApp(appPath: string, identity: AppIdentity): void {
	brandPlist(path.join(appPath, "Contents", "Info.plist"), identity, identity.productName);
	const frameworks = path.join(appPath, "Contents", "Frameworks");
	if (!existsSync(frameworks)) return;
	for (const entry of readdirSync(frameworks)) {
		if (!entry.endsWith(".app")) continue;
		const helperName = entry.replace(/\.app$/, "").replace(/^Electron/, identity.productName);
		brandPlist(
			path.join(frameworks, entry, "Contents", "Info.plist"),
			identity,
			helperName,
			`${identity.appBundleId}.helper`,
		);
	}
}

function brandPlist(
	plistPath: string,
	identity: AppIdentity,
	bundleName: string,
	bundleId: string = identity.appBundleId,
): void {
	if (!existsSync(plistPath)) return;
	const next = readFileSync(plistPath, "utf8")
		.replace(
			/<key>CFBundleDisplayName<\/key>\s*<string>[^<]*<\/string>/,
			`<key>CFBundleDisplayName</key>\n\t<string>${bundleName}</string>`,
		)
		.replace(
			/<key>CFBundleName<\/key>\s*<string>[^<]*<\/string>/,
			`<key>CFBundleName</key>\n\t<string>${bundleName}</string>`,
		)
		.replace(
			/<key>CFBundleIdentifier<\/key>\s*<string>[^<]*<\/string>/,
			`<key>CFBundleIdentifier</key>\n\t<string>${bundleId}</string>`,
		);
	writeFileSync(plistPath, next);
}

function copyDist(sourceDist: string, cacheDir: string): void {
	const copied = spawnSync("ditto", [sourceDist, cacheDir], { encoding: "utf8" });
	if (copied.status === 0) return;
	cpSync(sourceDist, cacheDir, { recursive: true, verbatimSymlinks: true });
}

function signApp(appPath: string): void {
	const result = spawnSync("codesign", ["--force", "--deep", "--sign", "-", appPath], {
		encoding: "utf8",
	});
	if (result.status !== 0) {
		throw new Error(result.stderr || `codesign failed for ${appPath}`);
	}
}
