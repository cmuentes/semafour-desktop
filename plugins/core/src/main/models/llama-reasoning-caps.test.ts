import { describe, expect, it } from "vitest";

import {
	llamaPropsUrl,
	parseLlamaReasoningCaps,
	presetReasoningEffort,
} from "./llama-reasoning-caps";

const QWEN4_PROPS = {
	chat_template_caps: {
		supports_reasoning_effort: true,
		reasoning_effort_levels: ["low", "high", "xhigh"],
		reasoning_effort_rejected: ["minimal", "medium", "max"],
	},
};

describe("parseLlamaReasoningCaps", () => {
	it("reads Qwen4 levels, drops rejected efforts, and defaults to high", () => {
		expect(parseLlamaReasoningCaps(QWEN4_PROPS)).toEqual({
			levels: ["low", "high", "xhigh"],
			defaultEffort: "high",
		});
	});

	it("uses the preset reasoning_effort when /props does not report one", () => {
		expect(parseLlamaReasoningCaps(QWEN4_PROPS, "xhigh")).toEqual({
			levels: ["low", "high", "xhigh"],
			defaultEffort: "xhigh",
		});
	});

	it("ignores a preset effort the template rejects", () => {
		expect(parseLlamaReasoningCaps(QWEN4_PROPS, "medium")?.defaultEffort).toBe("high");
	});
});

describe("llamaPropsUrl", () => {
	it("strips /v1 and asks the router for that model without loading it", () => {
		expect(llamaPropsUrl("http://localhost:9931/v1", "qwen4-agent")).toBe(
			"http://localhost:9931/props?model=qwen4-agent&autoload=false",
		);
		expect(llamaPropsUrl("http://localhost:9931", "qwen4-agent")).toBe(
			"http://localhost:9931/props?model=qwen4-agent&autoload=false",
		);
	});
});

describe("presetReasoningEffort", () => {
	it("reads reasoning_effort from a llama.cpp model preset", () => {
		expect(
			presetReasoningEffort(`[qwen4-agent]
chat-template-kwargs = {"reasoning_effort": "high"}
jinja = 1
`),
		).toBe("high");
	});
});
