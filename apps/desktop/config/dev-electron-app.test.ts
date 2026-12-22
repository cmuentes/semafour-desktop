import {
	lstatSync,
	mkdirSync,
	mkdtempSync,
	readFileSync,
	readlinkSync,
	rmSync,
	symlinkSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { getAppIdentity } from "./app-identity.js";
import { prepareDevElectronDist } from "./dev-electron-app.js";

const ELECTRON_PLIST = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>CFBundleDisplayName</key>
	<string>Electron</string>
	<key>CFBundleIdentifier</key>
	<string>com.github.Electron</string>
	<key>CFBundleName</key>
	<string>Electron</string>
	<key>CFBundleShortVersionString</key>
	<string>45.8.1</string>
</dict>
</plist>
`;

const HELPER_PLIST = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>CFBundleIdentifier</key>
	<string>com.github.Electron.helper</string>
	<key>CFBundleName</key>
	<string>Electron Helper</string>
</dict>
</plist>
`;

describe("development Electron app name", () => {
	const dirs: string[] = [];
	afterEach(() => {
		for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
	});

	it("brands a copied macOS Electron bundle as the development app", () => {
		const root = mkdtempSync(path.join(tmpdir(), "dev-electron-"));
		dirs.push(root);
		const sourceDist = path.join(root, "source");
		const cacheDir = path.join(root, "cache");
		const app = path.join(sourceDist, "Electron.app", "Contents");
		mkdirSync(path.join(app, "MacOS"), { recursive: true });
		mkdirSync(path.join(app, "Frameworks", "Electron Helper.app", "Contents"), { recursive: true });
		mkdirSync(path.join(app, "Frameworks", "Electron Framework.framework", "Versions", "A"), {
			recursive: true,
		});
		writeFileSync(path.join(app, "Info.plist"), ELECTRON_PLIST);
		writeFileSync(path.join(app, "MacOS", "Electron"), "");
		writeFileSync(
			path.join(
				app,
				"Frameworks",
				"Electron Framework.framework",
				"Versions",
				"A",
				"Electron Framework",
			),
			"",
		);
		symlinkSync(
			"Versions/Current/Electron Framework",
			path.join(app, "Frameworks", "Electron Framework.framework", "Electron Framework"),
		);
		symlinkSync(
			"A",
			path.join(app, "Frameworks", "Electron Framework.framework", "Versions", "Current"),
		);
		writeFileSync(
			path.join(app, "Frameworks", "Electron Helper.app", "Contents", "Info.plist"),
			HELPER_PLIST,
		);

		const dist = prepareDevElectronDist({
			platform: "darwin",
			sourceDist,
			cacheDir,
			identity: getAppIdentity("development"),
			sign: () => undefined,
		});

		expect(dist).toBe(cacheDir);
		const branded = readFileSync(
			path.join(cacheDir, "Electron.app", "Contents", "Info.plist"),
			"utf8",
		);
		expect(branded).toContain("<string>Semafour Dev</string>");
		expect(branded).toContain("<string>app.semafour.dev</string>");
		expect(branded).not.toContain("<string>Electron</string>");
		expect(branded).not.toContain("com.github.Electron");
		const helper = readFileSync(
			path.join(
				cacheDir,
				"Electron.app",
				"Contents",
				"Frameworks",
				"Electron Helper.app",
				"Contents",
				"Info.plist",
			),
			"utf8",
		);
		expect(helper).toContain("<string>Semafour Dev Helper</string>");
		const frameworkLink = path.join(
			cacheDir,
			"Electron.app",
			"Contents",
			"Frameworks",
			"Electron Framework.framework",
			"Electron Framework",
		);
		expect(lstatSync(frameworkLink).isSymbolicLink()).toBe(true);
		expect(readlinkSync(frameworkLink)).toBe("Versions/Current/Electron Framework");
		expect(
			readFileSync(path.join(sourceDist, "Electron.app", "Contents", "Info.plist"), "utf8"),
		).toBe(ELECTRON_PLIST);
	});

	it("leaves the stock Electron dist alone outside macOS", () => {
		expect(
			prepareDevElectronDist({
				platform: "linux",
				sourceDist: "/unused",
				cacheDir: "/unused",
				identity: getAppIdentity("development"),
				sign: () => undefined,
			}),
		).toBeUndefined();
	});
});
