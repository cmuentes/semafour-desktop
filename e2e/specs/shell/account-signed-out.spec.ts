import { test } from "../../fixtures/shell/account.js";
import { SIGNED_OUT_LAUNCH_ENV } from "../../testdata/account.js";

// Its own worker app, launched signed out. A worker option can't be set inside
// a describe group, so the signed-out specs live in their own file.
test.use({ appLaunchEnv: SIGNED_OUT_LAUNCH_ENV });

test.beforeEach(async ({ appShellPage, accountPage }) => {
	await appShellPage.verifyShellIsLoaded();
	await appShellPage.openSettings();
	await appShellPage.openAccountSettings();
	await accountPage.waitForAccountSettled();
});

test.describe("Account settings signed out @smoke", () => {
	test("does not offer Kilo sign-in", async ({ accountPage }) => {
		await accountPage.verifyKiloAccountAbsent();
	});

	test("stays without a Kilo account after reopening settings", async ({
		appShellPage,
		accountPage,
	}) => {
		await appShellPage.leaveSettings();
		await appShellPage.verifyShellIsLoaded();
		await appShellPage.openSettings();
		await appShellPage.openAccountSettings();
		await accountPage.waitForAccountSettled();
		await accountPage.verifyKiloAccountAbsent();
	});
});
