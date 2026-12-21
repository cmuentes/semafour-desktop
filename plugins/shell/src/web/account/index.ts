import type { PluginSdk } from "@semafour/kernel";

import { KiloTerms } from "@semafour/plugin-core/contracts";

import { OnboardingStep } from "../../contracts";
import { welcomeStep } from "./onboarding/steps";

/**
 * The welcome (terms) onboarding step. It needs kilo.core: without terms to
 * accept, a required welcome step would cover the app for good, so it is
 * left out.
 */
export function activateAccount(sdk: PluginSdk): void {
	if (sdk.domainObjects.get(KiloTerms))
		sdk.extensions.implement(OnboardingStep, "welcome", welcomeStep);
}
