import { useState } from "react";

import { useDomainObject } from "@semafour/kernel/web";
import { KILO_TERMS_VERSION, KiloTerms } from "@semafour/plugin-core/contracts";

import type { OnboardingStepImplementation, OnboardingStepProps } from "../../../contracts";
import { WelcomeStep } from "./WelcomeStep";

/**
 * The welcome splash, and the terms gate: required while the current terms
 * aren't accepted, so it covers the app until they are.
 */
export const welcomeStep: OnboardingStepImplementation = { Step: WelcomeOnboardingStep };

function WelcomeOnboardingStep({ next, children }: OnboardingStepProps) {
	const terms = useDomainObject(KiloTerms);
	const [checked, setChecked] = useState(false);
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const accept = async () => {
		if (!terms) return;
		setBusy(true);
		setError(null);
		try {
			await terms.methods.accept({ version: KILO_TERMS_VERSION });
			next();
		} catch {
			setError("Could not save your acceptance. Try again.");
		}
		setBusy(false);
	};

	return children({
		primary: null,
		busy,
		body: (
			<WelcomeStep
				termsAccepted={checked}
				busy={busy}
				error={error}
				onTermsAcceptedChange={setChecked}
				onContinue={() => void accept()}
			/>
		),
	});
}
