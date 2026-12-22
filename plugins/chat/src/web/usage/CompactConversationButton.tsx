import type { FC } from "react";

import { Button } from "@semafour/ui/components/button";

export const CompactConversationButton: FC<{
	disabled: boolean;
	onClick: () => void;
}> = ({ disabled, onClick }) => {
	return (
		<Button
			type="button"
			variant="outline"
			size="sm"
			className="w-full"
			data-qa-id="kilo-composer-compact"
			disabled={disabled}
			onClick={onClick}
		>
			Compact Conversation
		</Button>
	);
};
