import { test } from "../../fixtures/shell/ai-providers.js";

test.describe("AI Providers settings", () => {
	test("opens AI Providers without a Kilo sign-in @smoke", async ({
		appShellPage,
		aiProvidersPage,
	}) => {
		await appShellPage.verifyShellIsLoaded();
		await appShellPage.openSettings();
		await aiProvidersPage.openFromSettings();
		await aiProvidersPage.verifyKiloSignInAbsent();
		await aiProvidersPage.verifyProvidersListed();
		await appShellPage.leaveSettings();
		await appShellPage.verifyShellIsLoaded();
	});
});
