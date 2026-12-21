import { test } from "../../fixtures/shell/uts-auth.js";

test.beforeEach(async ({ appShellPage }) => {
	await appShellPage.verifyShellIsLoaded();
	await appShellPage.openSettingsIfClosed();
});

test.describe("UTS managed sign-in failures", () => {
	test("does not surface a Kilo device sign-in when the account is unavailable", async ({
		utsAuthPage,
	}) => {
		await utsAuthPage.openAccountSection();
		await utsAuthPage.verifyKiloSignInSurfacesAbsent();
	});
});
