import {
	click,
	expectElementToBeVisible,
	expectElementToContainText,
	getLocatorByTestId,
} from "@anaconda/playwright-utils";

import { openNewSession } from "../chat/agent-session.js";

/** Composer control that starts the LAN mobile bridge. */
export class MobilePage {
	private readonly trigger = () => getLocatorByTestId("kilo-mobile-server");
	private readonly toggle = () => getLocatorByTestId("kilo-mobile-server-toggle");
	private readonly copy = () => getLocatorByTestId("kilo-mobile-server-copy");
	private readonly url = () => getLocatorByTestId("kilo-mobile-server-url");

	async openComposer(): Promise<void> {
		await openNewSession();
	}

	async verifyControlVisible(): Promise<void> {
		await expectElementToBeVisible(
			this.trigger(),
			"The chat composer should show the mobile server icon",
		);
	}

	async startServer(): Promise<void> {
		await click(this.trigger());
		await expectElementToBeVisible(this.toggle(), "The mobile server menu should open");
		await click(this.toggle());
	}

	async verifyCopyableUrl(): Promise<void> {
		await click(this.trigger());
		await expectElementToBeVisible(this.copy(), "Starting the mobile server should offer Copy URL");
		await expectElementToContainText(this.url(), "Open this URL on your phone (same network)", {
			message: "The menu should tell the person to open the URL on a phone on the same network",
		});
	}

	async stopServer(): Promise<void> {
		await click(this.trigger());
		await expectElementToBeVisible(this.toggle(), "The mobile server menu should open");
		await click(this.toggle());
	}
}
