import { describe, expect, it } from "vitest";

import { discoverPlugins, KERNEL_CONTEXT_KEYS, KERNEL_DEFINITIONS } from "@semafour/kernel";
import chatManifest from "@semafour/plugin-chat/plugin.json";
import { CHAT_DEFINITIONS } from "@semafour/plugin-chat/contracts";
import coreManifest from "@semafour/plugin-core/plugin.json";
import { CORE_DEFINITIONS } from "@semafour/plugin-core/contracts";
import shellManifest from "@semafour/plugin-shell/plugin.json";
import { SHELL_DEFINITIONS } from "@semafour/plugin-shell/contracts";
import workSessionsManifest from "@semafour/plugin-work-sessions/plugin.json";
import { WORK_SESSIONS_DEFINITIONS } from "@semafour/plugin-work-sessions/contracts";

import manifest from "../../plugin.json";
import { MOBILE_DEFINITIONS, MOBILE_PLUGIN_ID } from "./index";

describe("kilo.mobile manifest", () => {
	const discover = () =>
		discoverPlugins(
			[
				{ manifest: coreManifest, definitions: CORE_DEFINITIONS },
				{ manifest: shellManifest, definitions: SHELL_DEFINITIONS },
				{ manifest: workSessionsManifest, definitions: WORK_SESSIONS_DEFINITIONS },
				{ manifest: chatManifest, definitions: CHAT_DEFINITIONS },
				{ manifest, definitions: MOBILE_DEFINITIONS },
			],
			{ kernelDefinitions: KERNEL_DEFINITIONS, kernelContextKeys: KERNEL_CONTEXT_KEYS },
		);

	it("agrees with its contracts and those of the kernel, kilo.core and kilo.chat", () => {
		expect(discover().issues).toEqual([]);
	});

	it("contributes the composer server control and the bridge domain object", () => {
		const plugin = discover().plugins.find((entry) => entry.manifest.id === MOBILE_PLUGIN_ID);
		expect(plugin?.manifest.contributes?.extensions?.["kilo.chat/composer-action"]).toEqual([
			{
				id: "server",
				slot: "toolbar-end",
				kind: "view",
				title: "Mobile Connection Settings",
				priority: 50,
			},
		]);
		expect(plugin?.manifest.domainObjects).toEqual([
			{
				id: "bridge",
				home: "main",
				description:
					"LAN mobile bridge: start, stop, advertised URLs, and the focused chat target.",
			},
		]);
	});
});
