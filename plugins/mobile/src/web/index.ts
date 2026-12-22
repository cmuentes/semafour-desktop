import { definePlugin, KernelClipboard, KernelCommand } from "@semafour/kernel";
import { ComposerAction } from "@semafour/plugin-chat/contracts";
import { Notifications } from "@semafour/plugin-shell/contracts";

import { MobileBridge, MOBILE_SERVER_ACTION_ID } from "../contracts";
import { MobileServerMenu } from "./MobileServerMenu";

export const mobileWebEntry = definePlugin({
	register(sdk) {
		sdk.extensions.implement(ComposerAction, MOBILE_SERVER_ACTION_ID, {
			kind: "view",
			Component: MobileServerMenu,
		});
		sdk.extensions.implement(KernelCommand, "toggle", async () => {
			await sdk.domainObjects.get(MobileBridge)?.methods.toggle(undefined);
		});
		sdk.extensions.implement(KernelCommand, "copy-url", async () => {
			const url = sdk.domainObjects.get(MobileBridge)?.getState().urls.at(0);
			if (!url) return;
			await sdk.domainObjects.get(KernelClipboard)?.methods.writeText({ text: url });
			await sdk.domainObjects.get(Notifications)?.methods.toast({ title: "URL copied" });
		});
	},
});

export default mobileWebEntry;
