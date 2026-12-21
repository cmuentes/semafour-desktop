import { test } from "../../fixtures/shell/uts-auth.js";

test.beforeEach(async ({ appShellPage }) => {
	await appShellPage.verifyShellIsLoaded();
});

test.describe("UTS managed sign-in", () => {
	test("verifies the managed-wire contract of the pinned bundled Kilo CLI while the stub is detached @smoke", async ({
		utsAuth,
		utsAuthPage,
	}) => {
		await utsAuth.verifyLaunchEnvValue(
			"kilo_cli_token_issuer",
			"legacy",
			"The app should be launched with the case-variant issuer env",
		);
		const stubReads = utsAuth.requestCount("authStatus");
		await utsAuth.detach();
		await utsAuth.refreshAccount();
		await utsAuth.verifyNoNewRequests(
			"authStatus",
			stubReads,
			"The detached stub must not answer the real CLI's account read",
		);
		await utsAuthPage.verifyRealCliAccountStatus();
		await utsAuth.attach();
		await utsAuth.refreshAccount();
	});

	test("does not offer Kilo sign-in, credits, or Kilo Pass", async ({
		appShellPage,
		utsAuthPage,
	}) => {
		await appShellPage.openSettingsIfClosed();
		await utsAuthPage.openAccountSection();
		await utsAuthPage.verifyKiloSignInSurfacesAbsent();
	});
});
