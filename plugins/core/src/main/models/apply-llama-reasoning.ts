import { modelKey, type ModelInfo } from "../../contracts";
import { isCustomProviderPackage } from "./custom-ai-provider";
import type { KiloGlobalConfig } from "./kilo-models-client";
import { probeLlamaReasoningCaps } from "./llama-reasoning-probe";

function isRecord(value: unknown): value is Record<string, unknown> {
	return !!value && typeof value === "object" && !Array.isArray(value);
}

function providerBaseURL(entry: unknown): string | undefined {
	if (!isRecord(entry) || !isRecord(entry.options) || typeof entry.options.baseURL !== "string") {
		return undefined;
	}
	const baseURL = entry.options.baseURL.trim();
	return baseURL.length > 0 ? baseURL : undefined;
}

function providerHeaders(entry: unknown): Record<string, string> | undefined {
	if (!isRecord(entry) || !isRecord(entry.options) || !isRecord(entry.options.headers)) {
		return undefined;
	}
	const headers: Record<string, string> = {};
	for (const [name, value] of Object.entries(entry.options.headers)) {
		if (typeof value === "string" && !value.includes("{env:")) headers[name] = value;
	}
	return Object.keys(headers).length > 0 ? headers : undefined;
}

function shouldProbe(
	config: KiloGlobalConfig,
	aiProviderId: string,
	contributed: boolean,
): boolean {
	const entry = config.provider?.[aiProviderId];
	if (!providerBaseURL(entry)) return false;
	if (contributed) return true;
	return isRecord(entry) && isCustomProviderPackage(entry.npm);
}

export function needsLlamaReasoningProbe(
	models: Record<string, ModelInfo>,
	config: KiloGlobalConfig,
	contributed: ReadonlySet<string>,
): boolean {
	return Object.values(models).some((model) =>
		shouldProbe(config, model.aiProviderId, contributed.has(model.aiProviderId)),
	);
}

export interface CachedLlamaReasoning {
	readonly variants: readonly string[];
	readonly defaultVariant: string;
}

function withCachedReasoning(model: ModelInfo, cached: CachedLlamaReasoning): ModelInfo {
	return {
		...model,
		variants: [...cached.variants],
		defaultVariant: cached.defaultVariant,
		reasoning: true,
	};
}

export function applyCachedLlamaReasoning(
	models: Record<string, ModelInfo>,
	cache: ReadonlyMap<string, CachedLlamaReasoning>,
): Record<string, ModelInfo> {
	const next = { ...models };
	for (const model of Object.values(models)) {
		const cached = cache.get(modelKey(model));
		if (!cached) continue;
		next[modelKey(model)] = withCachedReasoning(model, cached);
	}
	return next;
}

export async function applyLlamaReasoning(
	models: Record<string, ModelInfo>,
	config: KiloGlobalConfig,
	fetch: typeof globalThis.fetch,
	contributed: ReadonlySet<string>,
	cache: Map<string, CachedLlamaReasoning> = new Map(),
): Promise<Record<string, ModelInfo>> {
	const next = { ...models };
	await Promise.all(
		Object.values(models).map(async (model) => {
			if (!shouldProbe(config, model.aiProviderId, contributed.has(model.aiProviderId))) return;
			const key = modelKey(model);
			const entry = config.provider?.[model.aiProviderId];
			const baseURL = providerBaseURL(entry);
			if (!baseURL) return;
			const headers = providerHeaders(entry);
			const caps = await probeLlamaReasoningCaps({
				fetch,
				baseURL,
				modelId: model.modelId,
				...(headers ? { headers } : {}),
			});
			const cached = caps
				? { variants: caps.levels, defaultVariant: caps.defaultEffort }
				: cache.get(key);
			if (!cached) return;
			cache.set(key, cached);
			next[key] = withCachedReasoning(model, cached);
		}),
	);
	return next;
}
