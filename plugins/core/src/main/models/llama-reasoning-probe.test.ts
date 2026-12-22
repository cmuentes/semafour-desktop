import { describe, expect, it, vi } from "vitest";

import { probeLlamaReasoningCaps } from "./llama-reasoning-probe";

const QWEN4_PROPS = {
	chat_template_caps: {
		supports_reasoning_effort: true,
		reasoning_effort_levels: ["low", "high", "xhigh"],
		reasoning_effort_rejected: ["minimal", "medium", "max"],
	},
};

describe("probeLlamaReasoningCaps", () => {
	it("reads /props and the model preset default without loading the model", async () => {
		const fetch = vi.fn(async (input: string | URL | Request) => {
			const url = String(input);
			if (url.includes("/props?")) {
				return new Response(JSON.stringify(QWEN4_PROPS), { status: 200 });
			}
			if (url.endsWith("/models") || url.endsWith("/v1/models")) {
				return new Response(
					JSON.stringify({
						data: [
							{
								id: "qwen4-agent",
								status: {
									value: "loaded",
									preset: `[qwen4-agent]\nchat-template-kwargs = {"reasoning_effort": "high"}\n`,
								},
							},
						],
					}),
					{ status: 200 },
				);
			}
			return new Response("missing", { status: 404 });
		});

		await expect(
			probeLlamaReasoningCaps({
				fetch,
				baseURL: "http://localhost:9931",
				modelId: "qwen4-agent",
			}),
		).resolves.toEqual({
			levels: ["low", "high", "xhigh"],
			defaultEffort: "high",
		});
		expect(fetch.mock.calls.map(([input]) => String(input))).toEqual(
			expect.arrayContaining(["http://localhost:9931/props?model=qwen4-agent&autoload=false"]),
		);
	});
});
