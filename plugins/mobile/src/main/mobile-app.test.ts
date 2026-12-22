import { describe, expect, it } from "vitest";

import { getMobileHtml } from "./mobile-app";

describe("getMobileHtml", () => {
	it("serves a phone page that talks to the local /api proxy", () => {
		const html = getMobileHtml();
		expect(html).toContain("<title>Semafour</title>");
		expect(html).toContain('"/api" + path');
		expect(html).toContain("/api/event");
		expect(html).toContain("Approve Once");
		expect(html).not.toContain("KILO_REMOTE");
		expect(html).not.toContain("remote_control");
	});
});
