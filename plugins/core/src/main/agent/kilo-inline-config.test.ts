import path from "node:path";
import { pathToFileURL } from "node:url";

import { describe, expect, it } from "vitest";

import { kiloInlineConfigContent } from "./kilo-inline-config.js";

const ARCHIVE_COMMANDS_ASK = {
	"bash*": { "tar *": "ask", "unzip *": "ask", "gzip *": "ask", "gunzip *": "ask" },
};

describe("Kilo inline config", () => {
	it("passes plugins to Kilo as file URLs", () => {
		const file = path.join("/tmp", "kilo plugins", "anaconda-notebooks.js");

		expect(JSON.parse(kiloInlineConfigContent([file]))).toEqual({
			permission: ARCHIVE_COMMANDS_ASK,
			plugin: [pathToFileURL(file).href],
		});
	});

	it("omits an indexing origin", () => {
		expect(JSON.parse(kiloInlineConfigContent([]))).toEqual({
			permission: ARCHIVE_COMMANDS_ASK,
		});
	});

	it("lists the user's global AGENTS.md as an instruction file", () => {
		const file = path.join("/home/me", ".config", "kilo", "AGENTS.md");

		expect(JSON.parse(kiloInlineConfigContent([], file))).toMatchObject({
			instructions: [file],
		});
		expect(JSON.parse(kiloInlineConfigContent([]))).not.toHaveProperty("instructions");
	});
});
