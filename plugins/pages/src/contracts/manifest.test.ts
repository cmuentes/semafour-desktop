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
import {
	PAGES_DEFINITIONS,
	PAGES_MCP_TOOLS,
	PAGES_PLUGIN_ID,
	PAGES_TOOL_RENDERER_ID,
} from "./index";

describe("kilo.pages manifest", () => {
	const discover = () =>
		discoverPlugins(
			[
				{ manifest: coreManifest, definitions: CORE_DEFINITIONS },
				{ manifest: shellManifest, definitions: SHELL_DEFINITIONS },
				{ manifest: workSessionsManifest, definitions: WORK_SESSIONS_DEFINITIONS },
				{ manifest: chatManifest, definitions: CHAT_DEFINITIONS },
				{ manifest, definitions: PAGES_DEFINITIONS },
			],
			{ kernelDefinitions: KERNEL_DEFINITIONS, kernelContextKeys: KERNEL_CONTEXT_KEYS },
		);

	it("agrees with its contracts and those of the kernel and kilo.chat", () => {
		expect(discover().issues).toEqual([]);
	});

	it("contributes a kilo.chat/tool-renderer matching the Pages MCP tools", () => {
		const plugin = discover().plugins.find((entry) => entry.manifest.id === PAGES_PLUGIN_ID);
		expect(plugin?.manifest.contributes?.extensions?.["kilo.chat/tool-renderer"]).toEqual([
			{
				id: PAGES_TOOL_RENDERER_ID,
				mcpTools: [...PAGES_MCP_TOOLS],
			},
		]);
	});
});
