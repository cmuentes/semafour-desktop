import { afterEach, describe, expect, it, vi } from "vitest";
import { page } from "vitest/browser";

import { KILO_TERMS_VERSION } from "@semafour/plugin-core/contracts";

import { bootAccount, disposeHosts, renderOnboardingStep } from "./test-harness";

afterEach(disposeHosts);

describe("welcome and terms", () => {
	it("lets Get started continue without a terms checkbox, then records the acceptance", async () => {
		const { host, accept } = await bootAccount({ termsAccepted: false });
		const next = vi.fn();
		renderOnboardingStep(host, next);

		await expect.element(page.getByTestId("onboarding-welcome")).toBeVisible();
		await expect.element(page.getByText("Welcome to Semafour")).toBeVisible();
		await expect.element(page.getByTestId("onboarding-accept-terms")).not.toBeInTheDocument();
		await expect.element(page.getByTestId("onboarding-get-started")).toBeEnabled();
		await page.getByTestId("onboarding-get-started").click();

		await vi.waitFor(() => expect(accept).toHaveBeenCalledWith(KILO_TERMS_VERSION));
		await vi.waitFor(() => expect(next).toHaveBeenCalled());
		expect(host.renderer.contextKeys.get("kilo.core/termsAccepted")).toBe(true);
	});

	it("stays on the step and says so when the acceptance can't be saved", async () => {
		const { host } = await bootAccount({ termsAccepted: false, acceptFails: true });
		const next = vi.fn();
		renderOnboardingStep(host, next);

		await page.getByTestId("onboarding-get-started").click();

		await expect
			.element(page.getByTestId("onboarding-terms-error"))
			.toHaveTextContent("Could not save your acceptance. Try again.");
		expect(next).not.toHaveBeenCalled();
		await expect.element(page.getByTestId("onboarding-get-started")).toBeEnabled();
	});
});
