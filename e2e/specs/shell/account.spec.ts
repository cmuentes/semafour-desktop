import { test } from "../../fixtures/shell/account.js";

test.beforeEach(async ({ appShellPage, accountPage }) => {
	await appShellPage.verifyShellIsLoaded();
	await appShellPage.openSettings();
	await appShellPage.openAccountSettings();
	await accountPage.waitForAccountSettled();
});

test.describe("Account settings @smoke", () => {
	test("verifies account page layout", async ({ accountPage }) => {
		await accountPage.verifyPageHeading();
		await accountPage.verifyAccountsRegion();
	});

	test("does not show a Kilo account, credits, or Kilo Pass", async ({ accountPage }) => {
		await accountPage.verifyKiloAccountAbsent();
	});

	test("does not show a Kilo account in the sidebar", async ({ appShellPage }) => {
		await appShellPage.leaveSettings();
		await appShellPage.verifySidebarAccountAbsent();
	});
});
