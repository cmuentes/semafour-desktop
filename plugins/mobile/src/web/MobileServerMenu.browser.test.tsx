import { afterEach, describe, expect, it, vi } from "vitest";
import { page } from "vitest/browser";

import { definePlugin, KernelClipboard, KernelOs } from "@semafour/kernel";
import { createPluginHost, type PluginHost } from "@semafour/kernel/testing/plugin-host";
import chatManifest from "@semafour/plugin-chat/plugin.json";
import {
	CHAT_DEFINITIONS,
	ComposerAction,
	type ComposerActionImplementation,
	type ComposerContext,
} from "@semafour/plugin-chat/contracts";
import coreManifest from "@semafour/plugin-core/plugin.json";
import { CORE_DEFINITIONS } from "@semafour/plugin-core/contracts";
import shellManifest from "@semafour/plugin-shell/plugin.json";
import { Notifications, SHELL_DEFINITIONS } from "@semafour/plugin-shell/contracts";
import workSessionsManifest from "@semafour/plugin-work-sessions/plugin.json";
import { WORK_SESSIONS_DEFINITIONS } from "@semafour/plugin-work-sessions/contracts";

import manifest from "../../plugin.json";
import { MOBILE_DEFINITIONS, MobileBridge, type MobileBridgeState } from "../contracts";
import { mobileWebEntry } from "./index";

let activeHost: PluginHost | undefined;

afterEach(async () => {
	await activeHost?.dispose();
	activeHost = undefined;
});

const context: ComposerContext = {
	workSessionId: "ws-1",
	chatId: "chat-1",
	directory: "/work/repo",
	workspaceId: "space-1",
	workspaceFolders: [{ path: "/work/repo", isPrimary: true }],
};

async function renderMenu() {
	const writeText = vi.fn(async (_input: { text: string }) => {});
	const openExternal = vi.fn((_url: string) => true);
	const toast = vi.fn(async () => {});
	let state: MobileBridgeState = { running: false, urls: [], error: null };
	const setTarget = vi.fn(
		async (_target: { directory: string | null; chatId: string | null }) => state,
	);
	const host = await createPluginHost([
		{ manifest: coreManifest, definitions: CORE_DEFINITIONS },
		{
			manifest: shellManifest,
			definitions: SHELL_DEFINITIONS,
			main: definePlugin({
				register(sdk) {
					sdk.domainObjects.provide(Notifications, () => ({
						initialState: { notices: {} },
						methods: {
							toast,
							post: async () => "n1",
							dismiss: async () => {},
						},
					}));
				},
			}),
		},
		{ manifest: workSessionsManifest, definitions: WORK_SESSIONS_DEFINITIONS },
		{ manifest: chatManifest, definitions: CHAT_DEFINITIONS },
		{
			manifest,
			definitions: MOBILE_DEFINITIONS,
			web: mobileWebEntry,
			main: definePlugin({
				register(sdk) {
					sdk.domainObjects.provide(MobileBridge, (ctx) => ({
						initialState: state,
						methods: {
							toggle: async () => {
								state = state.running
									? { running: false, urls: [], error: null }
									: {
											running: true,
											urls: ["http://192.168.1.8:4098/?t=abc"],
											error: null,
										};
								ctx.setState(state);
								return state;
							},
							stop: async () => {
								state = { running: false, urls: [], error: null };
								ctx.setState(state);
								return state;
							},
							setTarget,
						},
					}));
				},
			}),
		},
	]);
	activeHost = host;
	host.main.kernelSdk.domainObjects.provide(KernelClipboard, () => ({
		initialState: {},
		methods: { writeText },
	}));
	host.main.kernelSdk.domainObjects.provide(KernelOs, () => ({
		initialState: {},
		methods: {
			openExternal: ({ url }) => openExternal(url),
			showItemInFolder: () => {},
			showLogs: () => ({ revealed: true }),
			logFilePath: () => "/logs/main.log",
		},
	}));
	host.renderSlot(ComposerAction, context, {
		select: (implementation: ComposerActionImplementation) =>
			implementation.kind === "view" ? implementation.Component : null,
	});
	return { writeText, openExternal, setTarget, host };
}

describe("MobileServerMenu", () => {
	it("shows the server icon, starts the bridge, and copies the phone URL", async () => {
		const { writeText, openExternal, setTarget } = await renderMenu();
		await expect.element(page.getByTestId("kilo-mobile-server")).toBeVisible();
		await expect
			.poll(() => setTarget.mock.calls[0]?.[0])
			.toEqual({
				directory: "/work/repo",
				chatId: "chat-1",
			});

		await page.getByTestId("kilo-mobile-server").click();
		await page.getByTestId("kilo-mobile-server-toggle").click();
		await expect
			.element(page.getByTestId("kilo-mobile-server"))
			.toHaveAttribute("data-running", "true");

		await page.getByTestId("kilo-mobile-server").click();
		await expect.element(page.getByTestId("kilo-mobile-server-copy")).toBeVisible();
		await page.getByTestId("kilo-mobile-server-copy").click();
		await expect
			.poll(() => writeText.mock.calls[0]?.[0])
			.toEqual({
				text: "http://192.168.1.8:4098/?t=abc",
			});

		await page.getByTestId("kilo-mobile-server").click();
		await page.getByTestId("kilo-mobile-server-open").click();
		await expect.poll(() => openExternal.mock.calls[0]?.[0]).toBe("http://192.168.1.8:4098/?t=abc");

		await hostCommands(activeHost!);
	});
});

async function hostCommands(host: PluginHost) {
	await host.renderer.commands.execute("kilo.mobile/toggle");
	await expect
		.element(page.getByTestId("kilo-mobile-server"))
		.toHaveAttribute("data-running", "false");
	await host.renderer.commands.execute("kilo.mobile/copy-url");
}
