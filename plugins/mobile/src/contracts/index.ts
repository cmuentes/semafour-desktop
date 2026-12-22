import { defineDomainObject, method, type PluginDefinitions } from "@semafour/kernel";
import { z } from "zod";

export const MOBILE_PLUGIN_ID = "kilo.mobile";

export const MOBILE_BRIDGE_ID = "bridge";

export const MOBILE_TOGGLE_COMMAND = "kilo.mobile/toggle";

export const MOBILE_COPY_URL_COMMAND = "kilo.mobile/copy-url";

export const MOBILE_SERVER_ACTION_ID = "server";

export const mobileBridgeStateSchema = z.object({
	running: z.boolean(),
	urls: z.array(z.string()),
	error: z.string().nullable(),
});

export type MobileBridgeState = z.output<typeof mobileBridgeStateSchema>;

export const mobileTargetSchema = z.object({
	directory: z.string().nullable(),
	chatId: z.string().nullable(),
});

export type MobileTarget = z.output<typeof mobileTargetSchema>;

export const MobileBridge = defineDomainObject({
	id: "kilo.mobile/bridge",
	home: "main",
	description: "LAN mobile bridge: start, stop, advertised URLs, and the focused chat target.",
	state: mobileBridgeStateSchema,
	methods: {
		toggle: method(z.undefined(), mobileBridgeStateSchema),
		stop: method(z.undefined(), mobileBridgeStateSchema),
		setTarget: method(mobileTargetSchema, mobileBridgeStateSchema),
	},
});

export const MOBILE_DOMAIN_OBJECTS = [MobileBridge] as const;

export const MOBILE_DEFINITIONS: PluginDefinitions = {
	domainObjects: MOBILE_DOMAIN_OBJECTS,
};
