import { test } from "../../fixtures/mobile.js";

test.describe("Mobile plugin @smoke", () => {
	test("shows the composer control and a copyable phone URL", async ({
		appShellPage,
		mobilePage,
	}) => {
		await appShellPage.verifyShellIsLoaded();
		await mobilePage.openComposer();
		await mobilePage.verifyControlVisible();
		await mobilePage.startServer();
		try {
			await mobilePage.verifyCopyableUrl();
		} finally {
			await mobilePage.stopServer();
		}
	});
});
