import { useStableCallback } from "@semafour/ui/hooks/use-stable";
import { toast } from "@semafour/ui/components/sonner";

import { CHAT_COMMANDS } from "../../contracts/commands";
import { useExecuteClientSlashCommand } from "../slash-commands/client-slash-commands";

export function useCompactChat(): () => void {
	const execute = useExecuteClientSlashCommand();
	return useStableCallback(() => {
		execute(CHAT_COMMANDS.compact, {
			name: "compact",
			onError: (error) => {
				console.error("[kilo.chat] compact failed", error);
				toast.error("Couldn't compact the chat", {
					description: error instanceof Error ? error.message : undefined,
				});
			},
		});
	});
}
