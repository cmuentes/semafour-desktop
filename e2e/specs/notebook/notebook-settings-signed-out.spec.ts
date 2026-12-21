import { test } from "../../fixtures/shell/settings.js";
import { SETTINGS_SECTIONS } from "../../testdata/settings.js";

/*
 * The Notebooks settings page in the same disposable signed-out app the
 * settings overview uses. This case names Notebooks so a failure points at
 * that page, and it reads the page only while that app is the page under
 * test: the fixture's teardown puts the shared signed-in app back, so the
 * last step here must run before the test ends.
 */
test.describe("Notebook settings signed out @smoke", () => {
	test("Verify the Notebooks page opens without a Kilo account", async ({
		signedOutApp: _signedOutApp,
		appShellPage,
		settingsPage,
	}) => {
		const notebooks = SETTINGS_SECTIONS.find((section) => section.id === "notebooks");
		if (!notebooks) throw new Error("The Notebooks settings section should be listed");
		await appShellPage.verifyShellIsLoaded();
		await settingsPage.clickSettingsIcon();
		await settingsPage.openSection(notebooks);
		await settingsPage.verifySectionOpenedSignedOut(notebooks);
	});
});
