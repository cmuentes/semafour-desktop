import { afterEach, describe, expect, it } from "vitest";

import {
	createTestHost,
	createTestKernelPair,
	type TestKernelPair,
} from "@semafour/kernel/testing";
import coreManifest from "@semafour/plugin-core/plugin.json";
import { CORE_DEFINITIONS, KiloServer } from "@semafour/plugin-core/contracts";

import manifest from "../../plugin.json";
import { MOBILE_DEFINITIONS, MobileBridge } from "../contracts";
import { createMobileMainEntry } from "./index";

const pairs: TestKernelPair[] = [];

afterEach(async () => {
	for (const pair of pairs.splice(0)) {
		await pair.renderer.deactivate();
		await pair.main.stop();
	}
});

async function boot() {
	const pair = await createTestKernelPair({
		host: createTestHost(),
		main: [
			{
				manifest: coreManifest,
				definitions: CORE_DEFINITIONS,
				entry: {
					register: (sdk) => {
						sdk.domainObjects.provide(KiloServer, () => ({
							initialState: { status: "ready" as const, version: "1.0.0" },
							methods: {
								connect: async () => ({
									baseUrl: "http://127.0.0.1:9",
									username: "kilo",
									password: "secret",
									version: "1.0.0",
									globalDirectory: "/tmp",
									gatewayOrigin: "https://example.invalid",
								}),
								restart: async () => {},
								disposeInstance: async () => {},
								userConfigFile: async () => ({ path: "/tmp/kilo.jsonc", exists: false }),
							},
						}));
					},
				},
			},
			{
				manifest,
				definitions: MOBILE_DEFINITIONS,
				entry: createMobileMainEntry({
					port: 0,
					host: "127.0.0.1",
					addresses: () => ["127.0.0.1"],
				}),
			},
		],
		renderer: [
			{
				manifest: coreManifest,
				definitions: CORE_DEFINITIONS,
				entry: { register() {} },
			},
			{
				manifest,
				definitions: MOBILE_DEFINITIONS,
				entry: { register() {} },
			},
		],
	});
	pairs.push(pair);
	return pair;
}

describe("kilo.mobile/bridge", () => {
	it("toggles the LAN listener and refreshes URLs when the focused chat changes", async () => {
		const pair = await boot();
		const bridge = pair.renderer.sdkFor("kilo.mobile").domainObjects.get(MobileBridge)!;

		const started = await bridge.methods.toggle(undefined);
		expect(started.running).toBe(true);
		expect(started.urls[0]).toMatch(/^http:\/\/127\.0\.0\.1:\d+\/\?t=/);

		const targeted = await bridge.methods.setTarget({
			directory: "/work/repo",
			chatId: "chat-9",
		});
		expect(targeted.urls[0]).toContain("s=chat-9");

		const origin = new URL(targeted.urls[0] ?? "").origin;
		const token = new URL(targeted.urls[0] ?? "").searchParams.get("t");
		const page = await fetch(`${origin}/?t=${token}`);
		expect(page.status).toBe(200);

		const stopped = await bridge.methods.stop(undefined);
		expect(stopped.running).toBe(false);
		await expect(fetch(`${origin}/?t=${token}`)).rejects.toThrow();
	});

	it("stops the listener when the plugin shuts down", async () => {
		const pair = await boot();
		const bridge = pair.renderer.sdkFor("kilo.mobile").domainObjects.get(MobileBridge)!;
		const started = await bridge.methods.toggle(undefined);
		const origin = new URL(started.urls[0] ?? "").origin;
		const token = new URL(started.urls[0] ?? "").searchParams.get("t");

		await pair.renderer.deactivate();
		await pair.main.stop();
		pairs.pop();

		await expect(fetch(`${origin}/?t=${token}`)).rejects.toThrow();
	});

	it("returns 503 from the proxy when connect fails", async () => {
		const pair = await createTestKernelPair({
			host: createTestHost(),
			main: [
				{
					manifest: coreManifest,
					definitions: CORE_DEFINITIONS,
					entry: {
						register: (sdk) => {
							sdk.domainObjects.provide(KiloServer, () => ({
								initialState: { status: "error" as const, message: "down" },
								methods: {
									connect: async () => {
										throw new Error("down");
									},
									restart: async () => {},
									disposeInstance: async () => {},
									userConfigFile: async () => ({ path: "/tmp/kilo.jsonc", exists: false }),
								},
							}));
						},
					},
				},
				{
					manifest,
					definitions: MOBILE_DEFINITIONS,
					entry: createMobileMainEntry({
						port: 0,
						host: "127.0.0.1",
						addresses: () => ["127.0.0.1"],
					}),
				},
			],
			renderer: [
				{
					manifest: coreManifest,
					definitions: CORE_DEFINITIONS,
					entry: { register() {} },
				},
				{
					manifest,
					definitions: MOBILE_DEFINITIONS,
					entry: { register() {} },
				},
			],
		});
		pairs.push(pair);
		const bridge = pair.renderer.sdkFor("kilo.mobile").domainObjects.get(MobileBridge)!;
		const started = await bridge.methods.toggle(undefined);
		const origin = new URL(started.urls[0] ?? "").origin;
		const token = new URL(started.urls[0] ?? "").searchParams.get("t");
		expect((await fetch(`${origin}/api/session?t=${token}`)).status).toBe(503);
	});
});
