import { test } from "../../fixtures/shell/onboarding.js";

test.describe("Onboarding", () => {
	test("walks a fresh profile through the welcome, work style and workspace steps", async ({
		appShellPage,
		onboardingPage,
	}) => {
		test.setTimeout(240_000);
		await onboardingPage.verifyWelcomeShown();
		await onboardingPage.continueFromWelcome();
		await onboardingPage.verifySignInStepAbsent();
		await onboardingPage.chooseWorkStyle();
		await onboardingPage.skipWorkspace();
		await onboardingPage.verifyClosed();
		await appShellPage.verifyShellIsLoaded();
	});
});
