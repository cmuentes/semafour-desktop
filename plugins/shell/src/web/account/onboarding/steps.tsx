import { useState } from "react";

import { useDomainObject } from "@semafour/kernel/web";
import { KILO_TERMS_VERSION, KiloTerms } from "@semafour/plugin-core/contracts";

import type { OnboardingStepImplementation, OnboardingStepProps } from "../../../contracts";
import { WelcomeStep } from "./WelcomeStep";

export const welcomeStep: OnboardingStepImplementation = { Step: WelcomeOnboardingStep };

function WelcomeOnboardingStep({ next, children }: OnboardingStepProps) {
	const terms = useDomainObject(KiloTerms);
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
		body: <WelcomeStep busy={busy} error={error} onContinue={() => void accept()} />,
	});
}
