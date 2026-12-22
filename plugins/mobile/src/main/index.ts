import {
	definePlugin,
	type DomainObjectContext,
	type KernelLogger,
	type PluginEntry,
} from "@semafour/kernel";
import { KiloServer } from "@semafour/plugin-core/contracts";

import { MobileBridge, type MobileBridgeState } from "../contracts";
import { MobileBridgeServer, type MobileBridgeOptions, type MobileConfig } from "./mobile-server";

const idle: MobileBridgeState = { running: false, urls: [], error: null };

export function createMobileMainEntry(options: MobileBridgeOptions = {}): PluginEntry {
	return definePlugin({
		register(sdk) {
			sdk.domainObjects.provide(MobileBridge, (ctx) => {
				const bridge = new MobileBridgeServer(options);
				let directory: string | null = null;
				let chatId: string | null = null;
				bridge.setDirectorySource(() => directory);
				bridge.setSessionSource(() => chatId);
				bridge.setConfigSource(() => readConfig(ctx, sdk.logger));
				ctx.onDispose(bridge.subscribe(() => ctx.setState(bridge.state)));
				ctx.onDispose(() => bridge.stop());
				return {
					initialState: idle,
					methods: {
						toggle: async () => {
							const state = await bridge.toggle();
							ctx.setState(state);
							return state;
						},
						stop: () => {
							bridge.stop();
							ctx.setState(bridge.state);
							return bridge.state;
						},
						setTarget: (target) => {
							directory = target.directory;
							chatId = target.chatId;
							bridge.refresh();
							ctx.setState(bridge.state);
							return bridge.state;
						},
					},
				};
			});
		},
	});
}

async function readConfig(
	ctx: DomainObjectContext<typeof MobileBridge>,
	logger: KernelLogger,
): Promise<MobileConfig | null> {
	const server = ctx.domainObjects.get(KiloServer);
	if (!server) return null;
	try {
		const connection = await server.methods.connect(undefined);
		return { baseUrl: connection.baseUrl, password: connection.password };
	} catch (err) {
		logger.warn("Mobile bridge could not connect to the Kilo server", err);
		return null;
	}
}

export const mobileMainEntry = createMobileMainEntry();

export default mobileMainEntry;
