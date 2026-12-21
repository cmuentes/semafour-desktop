import type { ReactNode } from "react";

import { SummaryCard } from "@semafour/ui/components/summary-card";

export function SettingsSummaryRow({
	htmlFor,
	title,
	description,
	actions,
}: {
	readonly htmlFor: string;
	readonly title: string;
	readonly description: string;
	readonly actions: ReactNode;
}) {
	return (
		<SummaryCard.Row>
			<SummaryCard.Content>
				<SummaryCard.Title>
					<label htmlFor={htmlFor}>{title}</label>
				</SummaryCard.Title>
				<SummaryCard.Description>{description}</SummaryCard.Description>
			</SummaryCard.Content>
			<SummaryCard.Actions>{actions}</SummaryCard.Actions>
		</SummaryCard.Row>
	);
}
