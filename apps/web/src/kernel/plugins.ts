import type { PluginEntry } from "@semafour/kernel";
import anacondaManifest from "@semafour/plugin-anaconda/plugin.json";
import { anacondaWebEntry } from "@semafour/plugin-anaconda/web";
import browserManifest from "@semafour/plugin-browser/plugin.json";
import { browserWebEntry } from "@semafour/plugin-browser/web";
import chatManifest from "@semafour/plugin-chat/plugin.json";
import { chatWebEntry } from "@semafour/plugin-chat/web";
import configExplorerManifest from "@semafour/plugin-config-explorer/plugin.json";
import { configExplorerWebEntry } from "@semafour/plugin-config-explorer/web";
import developerManifest from "@semafour/plugin-developer/plugin.json";
import { developerWebEntry } from "@semafour/plugin-developer/web";
import domainMapManifest from "@semafour/plugin-domain-map/plugin.json";
import { domainMapWebEntry } from "@semafour/plugin-domain-map/web";
import environmentsManifest from "@semafour/plugin-environments/plugin.json";
import { environmentsWebEntry } from "@semafour/plugin-environments/web";
import filesManifest from "@semafour/plugin-files/plugin.json";
import { filesWebEntry } from "@semafour/plugin-files/web";
import gitManifest from "@semafour/plugin-git/plugin.json";
import { gitWebEntry } from "@semafour/plugin-git/web";
import localInferenceManifest from "@semafour/plugin-local-inference/plugin.json";
import { localInferenceWebEntry } from "@semafour/plugin-local-inference/web";
import marketplaceManifest from "@semafour/plugin-marketplace/plugin.json";
import { marketplaceWebEntry } from "@semafour/plugin-marketplace/web";
import mobileManifest from "@semafour/plugin-mobile/plugin.json";
import { mobileWebEntry } from "@semafour/plugin-mobile/web";
import notebookManifest from "@semafour/plugin-notebook/plugin.json";
import { notebookWebEntry } from "@semafour/plugin-notebook/web";
import pagesManifest from "@semafour/plugin-pages/plugin.json";
import { pagesWebEntry } from "@semafour/plugin-pages/web";
import shellManifest from "@semafour/plugin-shell/plugin.json";
import { shellWebEntry } from "@semafour/plugin-shell/web";
import terminalManifest from "@semafour/plugin-terminal/plugin.json";
import { terminalWebEntry } from "@semafour/plugin-terminal/web";
import workSessionsManifest from "@semafour/plugin-work-sessions/plugin.json";
import { workSessionsWebEntry } from "@semafour/plugin-work-sessions/web";
import boardManifest from "@semafour/plugin-workspace-board/plugin.json";
import { boardWebEntry } from "@semafour/plugin-workspace-board/web";

/** Renderer entries of bundled plugins, by plugin id. Grows one plugin at a time. */
export const WEB_ENTRIES: Readonly<Record<string, PluginEntry>> = {
	[shellManifest.id]: shellWebEntry,
	[workSessionsManifest.id]: workSessionsWebEntry,
	[chatManifest.id]: chatWebEntry,
	[gitManifest.id]: gitWebEntry,
	[filesManifest.id]: filesWebEntry,
	[terminalManifest.id]: terminalWebEntry,
	[browserManifest.id]: browserWebEntry,
	[notebookManifest.id]: notebookWebEntry,
	[marketplaceManifest.id]: marketplaceWebEntry,
	[localInferenceManifest.id]: localInferenceWebEntry,
	[environmentsManifest.id]: environmentsWebEntry,
	[anacondaManifest.id]: anacondaWebEntry,
	[boardManifest.id]: boardWebEntry,
	[developerManifest.id]: developerWebEntry,
	[configExplorerManifest.id]: configExplorerWebEntry,
	[domainMapManifest.id]: domainMapWebEntry,
	[pagesManifest.id]: pagesWebEntry,
	[mobileManifest.id]: mobileWebEntry,
};
