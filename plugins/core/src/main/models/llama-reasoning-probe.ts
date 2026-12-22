import {
	llamaPropsUrl,
	parseLlamaReasoningCaps,
	presetReasoningEffort,
	type LlamaReasoningCaps,
} from "./llama-reasoning-caps";

export interface LlamaReasoningProbe {
	readonly fetch: typeof globalThis.fetch;
	readonly baseURL: string;
	readonly modelId: string;
	readonly headers?: Readonly<Record<string, string>>;
}

function llamaRoot(baseURL: string): string {
	return baseURL.replace(/\/+$/, "").replace(/\/v1$/i, "");
}

async function readJson(
	fetch: typeof globalThis.fetch,
	url: string,
	headers: Readonly<Record<string, string>> | undefined,
): Promise<unknown> {
	const response = await fetch(url, headers ? { headers } : undefined);
	if (!response.ok) return undefined;
	return response.json();
}

function presetOf(models: unknown, modelId: string): string | undefined {
	if (!models || typeof models !== "object" || !("data" in models) || !Array.isArray(models.data)) {
		return undefined;
	}
	for (const entry of models.data) {
		if (!entry || typeof entry !== "object") continue;
		const id = "id" in entry ? entry.id : undefined;
		if (id !== modelId) continue;
		const status = "status" in entry ? entry.status : undefined;
		if (!status || typeof status !== "object" || !("preset" in status)) return undefined;
		return typeof status.preset === "string" ? status.preset : undefined;
	}
	return undefined;
}

export async function probeLlamaReasoningCaps(
	probe: LlamaReasoningProbe,
): Promise<LlamaReasoningCaps | undefined> {
	try {
		const [props, models] = await Promise.all([
			readJson(probe.fetch, llamaPropsUrl(probe.baseURL, probe.modelId), probe.headers),
			readJson(probe.fetch, `${llamaRoot(probe.baseURL)}/models`, probe.headers),
		]);
		return parseLlamaReasoningCaps(props, presetReasoningEffort(presetOf(models, probe.modelId)));
	} catch {
		return undefined;
	}
}
