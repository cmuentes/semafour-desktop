import type {
	OnboardingStepImplementation,
	OnboardingStepProps,
} from "@semafour/plugin-shell/contracts";

export const localModelOnboardingStep: OnboardingStepImplementation = {
	Step: LocalModelOnboardingStep,
};

function LocalModelOnboardingStep({ children }: OnboardingStepProps) {
	return children({
		title: "Run a model on this device",
		subtitle: "Import a GGUF file in Local Model Server. You can skip this and add one later.",
		body: null,
		skippable: true,
	});
}
