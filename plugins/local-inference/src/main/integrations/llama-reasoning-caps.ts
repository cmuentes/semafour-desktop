export interface LlamaReasoningCaps {
	readonly levels: readonly string[];
	readonly defaultEffort: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return !!value && typeof value === "object" && !Array.isArray(value);
}

function stringList(value: unknown): string[] {
	if (!Array.isArray(value)) return [];
	return value.filter((entry): entry is string => typeof entry === "string" && entry.length > 0);
}

function defaultEffortOf(levels: readonly string[], reported: string | undefined): string {
	if (reported && levels.includes(reported)) return reported;
	if (levels.includes("high")) return "high";
	return levels[levels.length - 1]!;
}

export function parseLlamaReasoningCaps(
	props: unknown,
	presetEffort?: string,
): LlamaReasoningCaps | undefined {
	if (!isRecord(props) || !isRecord(props.chat_template_caps)) return undefined;
	const caps = props.chat_template_caps;
	if (caps.supports_reasoning_effort !== true) return undefined;
	const rejected = new Set(stringList(caps.reasoning_effort_rejected));
	const levels = stringList(caps.reasoning_effort_levels).filter((level) => !rejected.has(level));
	if (levels.length === 0) return undefined;
	const reported =
		typeof caps.reasoning_effort === "string"
			? caps.reasoning_effort
			: typeof props.reasoning_effort === "string"
				? props.reasoning_effort
				: presetEffort;
	return { levels, defaultEffort: defaultEffortOf(levels, reported) };
}

export function llamaPropsUrl(baseURL: string, modelId: string): string {
	const root = baseURL.replace(/\/+$/, "").replace(/\/v1$/i, "");
	const url = new URL("/props", `${root}/`);
	url.searchParams.set("model", modelId);
	url.searchParams.set("autoload", "false");
	return url.toString();
}

export function presetReasoningEffort(preset: unknown): string | undefined {
	if (typeof preset !== "string") return undefined;
	const match = /chat-template-kwargs\s*=\s*(\{.*\})/.exec(preset);
	if (!match?.[1]) return undefined;
	try {
		const parsed: unknown = JSON.parse(match[1]);
		if (!isRecord(parsed) || typeof parsed.reasoning_effort !== "string") return undefined;
		return parsed.reasoning_effort;
	} catch {
		return undefined;
	}
}

function llamaRoot(baseURL: string): string {
	return baseURL.replace(/\/+$/, "").replace(/\/v1$/i, "");
}

async function readJson(
	fetch: (input: string | URL | Request, init?: RequestInit) => Promise<Response>,
	url: string,
	headers: Readonly<Record<string, string>>,
): Promise<unknown> {
	const response = await fetch(url, { headers });
	if (!response.ok) return undefined;
	return response.json();
}

function presetOf(models: unknown, modelId: string): string | undefined {
	if (!models || typeof models !== "object" || !("data" in models) || !Array.isArray(models.data)) {
		return undefined;
	}
	for (const entry of models.data) {
		if (!entry || typeof entry !== "object") continue;
		if (!("id" in entry) || entry.id !== modelId) continue;
		const status = "status" in entry ? entry.status : undefined;
		if (!status || typeof status !== "object" || !("preset" in status)) return undefined;
		return typeof status.preset === "string" ? status.preset : undefined;
	}
	return undefined;
}

export async function probeLlamaReasoningCaps(options: {
	readonly fetch: (input: string | URL | Request, init?: RequestInit) => Promise<Response>;
	readonly baseURL: string;
	readonly modelId: string;
	readonly apiKey: string;
}): Promise<LlamaReasoningCaps | undefined> {
	const headers = { Authorization: `Bearer ${options.apiKey}` };
	try {
		const [props, models] = await Promise.all([
			readJson(options.fetch, llamaPropsUrl(options.baseURL, options.modelId), headers),
			readJson(options.fetch, `${llamaRoot(options.baseURL)}/models`, headers),
		]);
		return parseLlamaReasoningCaps(props, presetReasoningEffort(presetOf(models, options.modelId)));
	} catch {
		return undefined;
	}
}
