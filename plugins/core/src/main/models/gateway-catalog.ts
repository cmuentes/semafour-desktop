import type { GatewayModelDetails } from "../../contracts";

/** How long a read catalog is fresh enough to skip `refreshGatewayCatalog`. */
export const GATEWAY_CATALOG_FRESH_MS = 5 * 60_000;

/** This app does not call the Kilo gateway catalog. */
export function fetchGatewayModelDetails(_netFetch: typeof fetch): Promise<GatewayModelDetails[]> {
	return Promise.resolve([]);
}
