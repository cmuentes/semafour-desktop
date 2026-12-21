export type SettingsSection = {
	id: string;
	title: string;
	/** Root rendered once the section is open. The heading alone does not prove the page opened. */
	contentTestId?: string;
};

/** The labeled settings categories (`kilo.shell/settings-category`); General sits unlabeled at the top. */
export const SETTINGS_GROUPS = [
	{ id: "ai", label: "AI" },
	// kilo.developer runs behind the `developer` flag, which package:e2e forces on.
	{ id: "developer", label: "Developer" },
] as const;

/**
 * Behind `environments-feature` (forced on by `package:e2e`). Kept out of `SETTINGS_SECTIONS`:
 * opening it starts the conda bridge, so only the environments fixture's conda sandbox opens it.
 */
export const CONDA_ENVIRONMENTS_SECTION: SettingsSection = {
	id: "environments",
	title: "Conda Environments",
	contentTestId: "environments-page",
};

/**
 * Every bundled settings section (`kilo.shell/settings-section`), as origin
 * listed them, except `CONDA_ENVIRONMENTS_SECTION`. Developer → Tools
 * (kilo.developer), Cleanup (kilo.work-sessions' `session-cleanup`), and
 * External AI apps (kilo.core's `external-api-apps-settings`) are flag-gated;
 * `package:e2e` forces all of them on.
 */
export const SETTINGS_SECTIONS: readonly SettingsSection[] = [
	{ id: "about", title: "About" },
	{ id: "account", title: "Account" },
	{ id: "appearance", title: "Appearance" },
	{ id: "keyboard-shortcuts", title: "Shortcuts" },
	{ id: "tools", title: "Tools", contentTestId: "developer-tools-settings" },
	{
		id: "notebooks",
		title: "Notebooks",
		contentTestId: "notebook-settings",
	},
	{ id: "notifications", title: "Notifications" },
	{ id: "cleanup", title: "Cleanup", contentTestId: "cleanup-settings" },
	{ id: "privacy", title: "Privacy" },
	// kilo.shell's `user-plugins` flag; `package:e2e` forces it on.
	{ id: "user-plugins", title: "Plugins" },
	{ id: "ai-providers", title: "AI Providers" },
	{ id: "kilo-marketplace", title: "Agent Behavior" },
	{
		id: "local-model-server",
		title: "Local Model Server",
		contentTestId: "local-model-server-page",
	},
	{ id: "external-ai-apps", title: "External AI apps" },
];
