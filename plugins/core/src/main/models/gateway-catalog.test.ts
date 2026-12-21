import { describe, expect, it, vi } from "vitest";

import { fetchGatewayModelDetails } from "./gateway-catalog";

describe("fetchGatewayModelDetails", () => {
	it("returns an empty catalog and does not call the Kilo gateway", async () => {
		const netFetch = vi.fn<typeof fetch>();

		await expect(fetchGatewayModelDetails(netFetch)).resolves.toEqual([]);
		expect(netFetch).not.toHaveBeenCalled();
	});
});
