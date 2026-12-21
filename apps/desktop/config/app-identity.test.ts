import { describe, expect, it } from "vitest";

import {
	getAppCopyright,
	getAppIdentity,
	getDmgVolumeTitle,
	getVersionedSetupExecutableName,
} from "./app-identity.js";

describe("app identity", () => {
	it("isolates the development environment", () => {
		expect(getAppIdentity("development")).toEqual({
			appBundleId: "app.semafour.dev",
			environment: "development",
			executableName: "semafour-dev",
			productName: "Semafour Dev",
			setupExecutableName: "Semafour-Dev-Setup.exe",
			squirrelName: "SemafourDev",
			userDataName: "Semafour Dev",
			windowsAppUserModelId: "com.squirrel.SemafourDev.semafour-dev",
		});
	});

	it.each(["preview", "stable"] as const)("installs %s as the one Semafour app", (environment) => {
		expect(getAppIdentity(environment)).toEqual({
			appBundleId: "app.semafour",
			environment,
			executableName: "semafour",
			productName: "Semafour",
			setupExecutableName: "Semafour-Setup.exe",
			squirrelName: "Semafour",
			userDataName: "Semafour",
			windowsAppUserModelId: "com.squirrel.Semafour.semafour",
		});
	});

	it.each([
		["stable", "1.2.3", "x64", "Semafour-1.2.3-x64-Setup.exe"],
		[
			"preview",
			"1.2.3-preview-260101-12345",
			"arm64",
			"Semafour-1.2.3-preview-260101-12345-arm64-Setup.exe",
		],
		["development", "0.0.0", "x64", "Semafour-Dev-0.0.0-x64-Setup.exe"],
	] as const)(
		"versions the %s Windows installer file name",
		(environment, version, arch, expected) => {
			expect(getVersionedSetupExecutableName(getAppIdentity(environment), version, arch)).toBe(
				expected,
			);
		},
	);

	it("uses track-specific DMG volume titles", () => {
		expect(getDmgVolumeTitle("preview")).toBe("Semafour Preview");
		expect(getDmgVolumeTitle("stable")).toBe("Semafour");
	});
});

describe("app copyright", () => {
	it("credits Anaconda, Inc. from the year the codebase started", () => {
		expect(getAppCopyright(new Date("2026-11-04T12:00:00Z"))).toBe(
			"Copyright © 2026 Anaconda, Inc.",
		);
	});

	it("extends the year range as the build date advances", () => {
		expect(getAppCopyright(new Date("2028-02-01T00:00:00Z"))).toBe(
			"Copyright © 2026–2028 Anaconda, Inc.",
		);
	});
});
