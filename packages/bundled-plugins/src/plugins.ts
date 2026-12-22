import browserManifest from "@semafour/plugin-browser/plugin.json";
import { BROWSER_DEFINITIONS } from "@semafour/plugin-browser/contracts";
import chatManifest from "@semafour/plugin-chat/plugin.json";
import { CHAT_DEFINITIONS } from "@semafour/plugin-chat/contracts";
import coreManifest from "@semafour/plugin-core/plugin.json";
import { CORE_DEFINITIONS } from "@semafour/plugin-core/contracts";
import filesManifest from "@semafour/plugin-files/plugin.json";
import { FILES_DEFINITIONS } from "@semafour/plugin-files/contracts";
import gitManifest from "@semafour/plugin-git/plugin.json";
import { GIT_DEFINITIONS } from "@semafour/plugin-git/contracts";
import notebookManifest from "@semafour/plugin-notebook/plugin.json";
import { NOTEBOOK_DEFINITIONS } from "@semafour/plugin-notebook/contracts";
import marketplaceManifest from "@semafour/plugin-marketplace/plugin.json";
import { MARKETPLACE_DEFINITIONS } from "@semafour/plugin-marketplace/contracts";
import localInferenceManifest from "@semafour/plugin-local-inference/plugin.json";
import { LOCAL_INFERENCE_DEFINITIONS } from "@semafour/plugin-local-inference/contracts";
import environmentsManifest from "@semafour/plugin-environments/plugin.json";
import { ENVIRONMENTS_DEFINITIONS } from "@semafour/plugin-environments/contracts";
import anacondaManifest from "@semafour/plugin-anaconda/plugin.json";
import { ANACONDA_DEFINITIONS } from "@semafour/plugin-anaconda/contracts";
import nvidiaManifest from "@semafour/plugin-nvidia/plugin.json";
import { NVIDIA_DEFINITIONS } from "@semafour/plugin-nvidia/contracts";
import boardManifest from "@semafour/plugin-workspace-board/plugin.json";
import { BOARD_DEFINITIONS } from "@semafour/plugin-workspace-board/contracts";
import developerManifest from "@semafour/plugin-developer/plugin.json";
import { DEVELOPER_DEFINITIONS } from "@semafour/plugin-developer/contracts";
import configExplorerManifest from "@semafour/plugin-config-explorer/plugin.json";
import { CONFIG_EXPLORER_DEFINITIONS } from "@semafour/plugin-config-explorer/contracts";
import domainMapManifest from "@semafour/plugin-domain-map/plugin.json";
import { DOMAIN_MAP_DEFINITIONS } from "@semafour/plugin-domain-map/contracts";
import pagesManifest from "@semafour/plugin-pages/plugin.json";
import { PAGES_DEFINITIONS } from "@semafour/plugin-pages/contracts";
import mobileManifest from "@semafour/plugin-mobile/plugin.json";
import { MOBILE_DEFINITIONS } from "@semafour/plugin-mobile/contracts";
import shellManifest from "@semafour/plugin-shell/plugin.json";
import { SHELL_DEFINITIONS } from "@semafour/plugin-shell/contracts";
import terminalManifest from "@semafour/plugin-terminal/plugin.json";
import { TERMINAL_DEFINITIONS } from "@semafour/plugin-terminal/contracts";
import workSessionsManifest from "@semafour/plugin-work-sessions/plugin.json";
import { WORK_SESSIONS_DEFINITIONS } from "@semafour/plugin-work-sessions/contracts";

import type { BundledPlugin } from "./registrations";

/**
 * Every plugin that ships with the app. The kernel orders them by `requires`;
 * each process attaches its own entries with `withEntries`.
 */
export const BUNDLED_PLUGINS: readonly BundledPlugin[] = [
	{ manifest: coreManifest, definitions: CORE_DEFINITIONS, mainOnly: true },
	{ manifest: shellManifest, definitions: SHELL_DEFINITIONS },
	{ manifest: workSessionsManifest, definitions: WORK_SESSIONS_DEFINITIONS },
	{ manifest: chatManifest, definitions: CHAT_DEFINITIONS },
	{ manifest: gitManifest, definitions: GIT_DEFINITIONS },
	{ manifest: filesManifest, definitions: FILES_DEFINITIONS },
	{ manifest: terminalManifest, definitions: TERMINAL_DEFINITIONS },
	{ manifest: browserManifest, definitions: BROWSER_DEFINITIONS },
	{ manifest: notebookManifest, definitions: NOTEBOOK_DEFINITIONS },
	{ manifest: marketplaceManifest, definitions: MARKETPLACE_DEFINITIONS },
	{ manifest: localInferenceManifest, definitions: LOCAL_INFERENCE_DEFINITIONS },
	{ manifest: environmentsManifest, definitions: ENVIRONMENTS_DEFINITIONS },
	{ manifest: anacondaManifest, definitions: ANACONDA_DEFINITIONS },
	{ manifest: nvidiaManifest, definitions: NVIDIA_DEFINITIONS, mainOnly: true },
	{ manifest: boardManifest, definitions: BOARD_DEFINITIONS },
	{ manifest: developerManifest, definitions: DEVELOPER_DEFINITIONS },
	{ manifest: configExplorerManifest, definitions: CONFIG_EXPLORER_DEFINITIONS },
	{ manifest: domainMapManifest, definitions: DOMAIN_MAP_DEFINITIONS },
	{ manifest: pagesManifest, definitions: PAGES_DEFINITIONS },
	{ manifest: mobileManifest, definitions: MOBILE_DEFINITIONS },
];
