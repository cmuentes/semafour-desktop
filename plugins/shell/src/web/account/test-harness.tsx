// Test harness: the account area on a plugin host, over a kilo.core stand-in the test controls.
import { vi } from "vitest";

import {
	KernelClipboard,
	KernelOs,
	type DomainObjectProvider,
	type PluginEntry,
} from "@semafour/kernel";
import {
	createPluginHost,
	type HostedPlugin,
	type PluginHost,
} from "@semafour/kernel/testing/plugin-host";
import coreManifest from "@semafour/plugin-core/plugin.json";
import {
	CORE_DEFINITIONS,
	KILO_TERMS_VERSION,
	KiloAccount,
	KiloTerms,
	type AccountState,
	type KiloProfile,
} from "@semafour/plugin-core/contracts";
import { Dialog, DialogContent } from "@semafour/ui/components/dialog";

import shellManifest from "../../../plugin.json";
import {
	Navigation,
	OnboardingStep,
	SHELL_DEFINITIONS,
	type OnboardingStepView,
} from "../../contracts";
import { activateAccount } from "./index";
import { welcomeStep } from "./onboarding/steps";

export const PROFILE: KiloProfile = {
	profile: {
		email: "ada@example.com",
		name: "Ada Lovelace",
		organizations: [{ id: "org-1", name: "Analytical Engines", role: "billing_admin" }],
		hasPersonalAccount: true,
	},
	balance: { balance: 12.5 },
	kiloPass: {
		currentPeriodBaseCreditsUsd: 20,
		currentPeriodUsageUsd: 5,
		currentPeriodBonusCreditsUsd: 0,
	},
	currentOrgId: null,
};

export const SIGNED_OUT: AccountState = {
	connection: "connected",
	signedIn: false,
	profile: null,
	profileError: null,
	signInExpired: false,
	deviceSignIn: { status: "idle" },
	refreshing: false,
	signOutError: null,
	legacyAccount: false,
};

export const SIGNED_IN: AccountState = { ...SIGNED_OUT, signedIn: true, profile: PROFILE };

/** Stands in for kilo.core's main entry: an account and terms the test controls. */
function fakeCore(initial: AccountState, termsAccepted: boolean, acceptFails: boolean) {
	const methods = {
		signIn: vi.fn(async () => ({ signedIn: false })),
		reconnect: vi.fn(async () => ({ signedIn: false })),
		confirmSignIn: vi.fn(),
		cancelSignIn: vi.fn(),
		signOut: vi.fn(),
		refresh: vi.fn(),
	};
	const accept = vi.fn();
	let setAccount: (state: AccountState) => void = () => {};
	const main: PluginEntry = {
		register(sdk) {
			const account = sdk.domainObjects.provide(KiloAccount, () => ({
				initialState: initial,
				methods,
			}));
			setAccount = (state) => account.setState(state);
			const terms: DomainObjectProvider<typeof KiloTerms> = sdk.domainObjects.provide(
				KiloTerms,
				() => ({
					initialState: { version: KILO_TERMS_VERSION, accepted: termsAccepted, acceptedAt: null },
					methods: {
						accept: ({ version }) => {
							accept(version);
							if (acceptFails) throw new Error("disk full");
							sdk.context.set("termsAccepted", true);
							terms.setState({ version, accepted: true, acceptedAt: 1 });
							return terms.state;
						},
					},
				}),
			);
			sdk.context.set("termsAccepted", termsAccepted);
		},
	};
	return { main, methods, accept, setAccount: (state: AccountState) => setAccount(state) };
}

const booted: PluginHost[] = [];

/** Stops every host booted by the test; call from `afterEach`. */
export async function disposeHosts(): Promise<void> {
	await Promise.all(booted.splice(0).map((host) => host.dispose()));
}

/** Boots kilo.shell's account area with a fake kilo.core, Navigation, OS and clipboard. */
export async function bootAccount(
	options: {
		account?: AccountState;
		termsAccepted?: boolean;
		/** The terms can't be saved. */
		acceptFails?: boolean;
		/** False for browser mode; defaults to the desktop app. */
		desktop?: boolean;
		guests?: readonly HostedPlugin[];
	} = {},
) {
	const core = fakeCore(
		options.account ?? SIGNED_OUT,
		options.termsAccepted ?? true,
		options.acceptFails ?? false,
	);
	const openSettings = vi.fn();
	const shellMain: PluginEntry = {
		register(sdk) {
			sdk.domainObjects.provide(Navigation, () => ({
				initialState: { windows: {} },
				methods: {
					navigate: () => {},
					openSettings: (input) => {
						openSettings(input);
					},
					goHome: () => {},
					openDialog: () => {},
					openTakeover: () => {},
					closeTakeover: () => {},
					reportLocation: () => {},
				},
			}));
		},
	};
	const shellWeb: PluginEntry = {
		register(sdk) {
			activateAccount(sdk);
		},
	};
	const host = await createPluginHost(
		[
			{ manifest: coreManifest, definitions: CORE_DEFINITIONS, main: core.main },
			{
				manifest: shellManifest,
				definitions: SHELL_DEFINITIONS,
				main: shellMain,
				web: shellWeb,
			},
			...(options.guests ?? []),
		],
		{ host: { desktop: options.desktop ?? true } },
	);
	booted.push(host);
	const openExternal = vi.fn(() => true);
	const writeText = vi.fn();
	host.main.kernelSdk.domainObjects.provide(KernelOs, () => ({
		initialState: {},
		methods: {
			openExternal,
			showItemInFolder: () => {},
			showLogs: () => ({ revealed: true }),
			logFilePath: () => "/logs/main.log",
		},
	}));
	host.main.kernelSdk.domainObjects.provide(KernelClipboard, () => ({
		initialState: {},
		methods: { writeText },
	}));
	return { ...core, host, openSettings, openExternal, writeText };
}

/**
 * Draws an onboarding step the way the onboarding host does: heading, body,
 * aside and the footer's primary/Skip actions, inside a dialog.
 */
function drawStep(view: OnboardingStepView) {
	return (
		<Dialog open>
			<DialogContent>
				{view.title ? <h2>{view.title}</h2> : null}
				{view.subtitle ? <p>{view.subtitle}</p> : null}
				<div data-qa-id="step-body">{view.body}</div>
				{view.aside}
				{view.primary ? (
					<button
						type="button"
						disabled={view.primary.disabled || view.busy}
						onClick={view.primary.onClick}
						data-qa-id="onboarding-continue"
					>
						{view.primary.label}
					</button>
				) : null}
				{view.skippable ? (
					<button type="button" data-qa-id="onboarding-skip">
						Skip
					</button>
				) : null}
				{view.busy ? <span data-qa-id="step-busy" /> : null}
			</DialogContent>
		</Dialog>
	);
}

/** Renders the welcome onboarding step the way the onboarding host does. */
export function renderOnboardingStep(host: PluginHost, next: () => void) {
	return host.renderSlot(
		OnboardingStep,
		{ next, children: drawStep },
		{ select: (implementation) => (implementation === welcomeStep ? welcomeStep.Step : undefined) },
	);
}
