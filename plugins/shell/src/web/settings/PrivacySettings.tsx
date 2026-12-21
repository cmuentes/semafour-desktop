import { useState } from "react";

import { KernelDataCollection } from "@semafour/kernel";
import { useDomainObject, useDomainObjectState } from "@semafour/kernel/web";
import { FieldError } from "@semafour/ui/components/field";
import { SettingsPageHeader, SettingsTarget } from "@semafour/ui/components/settings-page-header";
import { Skeleton, SkeletonText } from "@semafour/ui/components/skeleton";
import { SUMMARY_CARD_SURFACE, SummaryCard } from "@semafour/ui/components/summary-card";
import { Switch } from "@semafour/ui/components/switch";

const selectChoice = (state: { choice: boolean }) => state.choice;

/**
 * Settings → Privacy. Shows the saved choice, not effective consent: builds
 * that force collection off (e2e) must still let the toggle round-trip.
 */
export function PrivacySettings() {
	const dataCollection = useDomainObject(KernelDataCollection);
	const choice = useDomainObjectState(KernelDataCollection, selectChoice);
	const [pending, setPending] = useState<boolean | null>(null);
	const [error, setError] = useState<string | null>(null);

	const save = async (allowed: boolean) => {
		if (!dataCollection) return;
		setPending(allowed);
		setError(null);
		try {
			await dataCollection.methods.setChoice({ allowed });
		} catch (cause) {
			setError(
				cause instanceof Error
					? cause.message
					: "Could not update privacy settings. Retry the change.",
			);
		}
		setPending(null);
	};

	return (
		<div className="flex min-w-0 flex-col gap-6">
			<SettingsPageHeader />
			<div className="flex min-w-0 flex-col gap-4" data-qa-id="privacy-settings">
				<div className={SUMMARY_CARD_SURFACE}>
					{choice === undefined ? (
						<SummaryCard.Row role="status" aria-busy="true" aria-label="Loading privacy settings">
							<SummaryCard.Content>
								<SummaryCard.Title>
									<SkeletonText className="w-64" />
								</SummaryCard.Title>
								<SummaryCard.Description>
									<SkeletonText className="w-48" />
								</SummaryCard.Description>
							</SummaryCard.Content>
							<SummaryCard.Actions>
								<Skeleton className="h-[18.4px] w-8 rounded-full" />
							</SummaryCard.Actions>
						</SummaryCard.Row>
					) : (
						<>
							<SettingsTarget setting="kilo.shell/usage-analytics">
								<SummaryCard.Row>
									<SummaryCard.Content>
										<SummaryCard.Title>
											<label htmlFor="privacy-data-collection">
												Share usage analytics and crash reports
											</label>
										</SummaryCard.Title>
										<SummaryCard.Description className="line-clamp-none">
											Includes the embedded Kilo service and conda environment manager. Chat,
											sign-in, and updates still use the network.
										</SummaryCard.Description>
									</SummaryCard.Content>
									<SummaryCard.Actions>
										<Switch
											id="privacy-data-collection"
											data-qa-id="privacy-data-collection"
											checked={pending ?? choice}
											onCheckedChange={(allowed) => void save(allowed)}
										/>
									</SummaryCard.Actions>
								</SummaryCard.Row>
							</SettingsTarget>
							{error ? <FieldError className="px-4 py-3 text-xs">{error}</FieldError> : null}
						</>
					)}
				</div>
			</div>
		</div>
	);
}
