import { test } from "../../fixtures/shell/uts-auth.js";

test.beforeEach(async ({ appShellPage }) => {
	await appShellPage.verifyShellIsLoaded();
	await appShellPage.openSettingsIfClosed();
});

test.describe("UTS managed sign-out and account surfaces", () => {
	test("does not offer Kilo sign-in, credits, or Kilo Pass @smoke", async ({ utsAuthPage }) => {
		await utsAuthPage.openAccountSection();
		await utsAuthPage.verifyKiloSignInSurfacesAbsent();
	});

	test("opens Notebooks and Conda Environments without a Kilo account", async ({ utsAuthPage }) => {
		await utsAuthPage.openNotebooksSection();
		await utsAuthPage.openEnvironmentsSection();
	});
});
