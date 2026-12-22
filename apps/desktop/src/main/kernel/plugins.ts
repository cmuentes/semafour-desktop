import { createRequire } from "node:module";
import path from "node:path";

import { BUNDLED_PLUGINS, webPluginIds, withEntries } from "@semafour/bundled-plugins";
import type { PluginEntry, PluginRegistration } from "@semafour/kernel";
import anacondaManifest from "@semafour/plugin-anaconda/plugin.json";
import { anacondaMainEntry } from "@semafour/plugin-anaconda/main";
import browserManifest from "@semafour/plugin-browser/plugin.json";
import { browserMainEntry } from "@semafour/plugin-browser/main";
import chatManifest from "@semafour/plugin-chat/plugin.json";
import { chatMainEntry } from "@semafour/plugin-chat/main";
import configExplorerManifest from "@semafour/plugin-config-explorer/plugin.json";
import { configExplorerMainEntry } from "@semafour/plugin-config-explorer/main";
import coreManifest from "@semafour/plugin-core/plugin.json";
import { coreMainEntry } from "@semafour/plugin-core/main";
import filesManifest from "@semafour/plugin-files/plugin.json";
import { filesMainEntry } from "@semafour/plugin-files/main";
import environmentsManifest from "@semafour/plugin-environments/plugin.json";
import { environmentsMainEntry } from "@semafour/plugin-environments/main";
import gitManifest from "@semafour/plugin-git/plugin.json";
import { gitMainEntry } from "@semafour/plugin-git/main";
import localInferenceManifest from "@semafour/plugin-local-inference/plugin.json";
import { localInferenceMainEntry } from "@semafour/plugin-local-inference/main";
import marketplaceManifest from "@semafour/plugin-marketplace/plugin.json";
import { marketplaceMainEntry } from "@semafour/plugin-marketplace/main";
import mobileManifest from "@semafour/plugin-mobile/plugin.json";
import { mobileMainEntry } from "@semafour/plugin-mobile/main";
import nvidiaManifest from "@semafour/plugin-nvidia/plugin.json";
import { nvidiaMainEntry } from "@semafour/plugin-nvidia/main";
import notebookManifest from "@semafour/plugin-notebook/plugin.json";
import { notebookMainEntry } from "@semafour/plugin-notebook/main";
import shellManifest from "@semafour/plugin-shell/plugin.json";
import { shellMainEntry } from "@semafour/plugin-shell/main";
import terminalManifest from "@semafour/plugin-terminal/plugin.json";
import { terminalMainEntry } from "@semafour/plugin-terminal/main";
import workSessionsManifest from "@semafour/plugin-work-sessions/plugin.json";
import { workSessionsMainEntry } from "@semafour/plugin-work-sessions/main";
import boardManifest from "@semafour/plugin-workspace-board/plugin.json";
import { boardMainEntry } from "@semafour/plugin-workspace-board/main";

/** Main-process entries of bundled plugins, by plugin id. Grows one plugin at a time. */
export const MAIN_ENTRIES: Readonly<Record<string, PluginEntry>> = {
	[coreManifest.id]: coreMainEntry,
	[shellManifest.id]: shellMainEntry,
	[workSessionsManifest.id]: workSessionsMainEntry,
	[chatManifest.id]: chatMainEntry,
	[gitManifest.id]: gitMainEntry,
	[filesManifest.id]: filesMainEntry,
	[terminalManifest.id]: terminalMainEntry,
	[browserManifest.id]: browserMainEntry,
	[notebookManifest.id]: notebookMainEntry,
	[marketplaceManifest.id]: marketplaceMainEntry,
	[localInferenceManifest.id]: localInferenceMainEntry,
	[environmentsManifest.id]: environmentsMainEntry,
	[anacondaManifest.id]: anacondaMainEntry,
	[nvidiaManifest.id]: nvidiaMainEntry,
	[boardManifest.id]: boardMainEntry,
	[configExplorerManifest.id]: configExplorerMainEntry,
	[mobileManifest.id]: mobileMainEntry,
};

/** Packages of bundled plugins that ship files in `resources/`, by plugin id. */
const ASSET_PACKAGES: Readonly<Record<string, string>> = {
	[coreManifest.id]: "@semafour/plugin-core",
	[terminalManifest.id]: "@semafour/plugin-terminal",
	[notebookManifest.id]: "@semafour/plugin-notebook",
	[environmentsManifest.id]: "@semafour/plugin-environments",
};

export function mainRegistrations(): PluginRegistration[] {
	return withEntries(MAIN_ENTRIES, BUNDLED_PLUGINS);
}

export function bundledWebPluginIds(): string[] {
	return webPluginIds(BUNDLED_PLUGINS);
}

/**
 * A bundled plugin's package folder in development, found through its
 * `plugin.json` export (pnpm links it to the workspace source, where
 * `prepare-assets` stages its resources).
 */
export function bundledPluginRoot(pluginId: string): string | undefined {
	const packageName = ASSET_PACKAGES[pluginId];
	if (!packageName) return undefined;
	const require = createRequire(import.meta.url);
	return path.dirname(require.resolve(`${packageName}/plugin.json`));
}
