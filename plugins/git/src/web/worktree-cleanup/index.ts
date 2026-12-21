import type { PluginSdk } from "@semafour/kernel";
import { CleanupSection } from "@semafour/plugin-work-sessions/contracts";

import { WorktreeCleanupSettings } from "./WorktreeCleanupSettings";

/** Settings → Cleanup → Worktrees. */
export function activateWorktreeCleanupSettings(sdk: PluginSdk): void {
	sdk.extensions.implement(CleanupSection, "worktrees", WorktreeCleanupSettings);
}
