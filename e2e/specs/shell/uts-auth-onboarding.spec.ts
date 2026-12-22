import { onboardingTest as test } from "../../fixtures/shell/uts-auth.js";

test.describe("UTS managed sign-in in onboarding", () => {
	test("walks past welcome without a Kilo sign-in step @smoke", async ({ onboardingPage }) => {
		await onboardingPage.verifyWelcomeShown();
		await onboardingPage.continueFromWelcome();
		await onboardingPage.verifySignInStepAbsent();
	});
});
