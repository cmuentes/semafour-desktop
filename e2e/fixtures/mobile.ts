import { MobilePage } from "../pages/mobile/mobile-page.js";
import { test as shellTest } from "./shell.js";

export const test = shellTest.extend<{ mobilePage: MobilePage }>({
	// oxlint-disable-next-line no-empty-pattern -- Playwright requires `{}` destructuring
	mobilePage: async ({}, use) => {
		await use(new MobilePage());
	},
});

export const { expect } = test;
