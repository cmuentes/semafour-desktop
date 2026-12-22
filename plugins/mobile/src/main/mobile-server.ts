import { randomBytes } from "node:crypto";
import http from "node:http";
import os from "node:os";
import type { AddressInfo } from "node:net";

import { getMobileHtml } from "./mobile-app";

export const MOBILE_BRIDGE_PORT = 4098;

const HOP = new Set([
	"connection",
	"keep-alive",
	"proxy-authenticate",
	"proxy-authorization",
	"proxy-connection",
	"te",
	"trailer",
	"transfer-encoding",
	"upgrade",
	"host",
	"accept-encoding",
]);

export type MobileConfig = {
	baseUrl: string;
	password: string;
};

export type MobileBridgeOptions = {
	port?: number;
	host?: string;
	addresses?: () => readonly string[];
};

export type MobileBridgeSnapshot = {
	running: boolean;
	urls: string[];
	error: string | null;
};

export function lanAddresses(): string[] {
	const found: string[] = [];
	for (const list of Object.values(os.networkInterfaces())) {
		if (!list) continue;
		for (const iface of list) {
			if (iface.family !== "IPv4" || iface.internal) continue;
			found.push(iface.address);
		}
	}
	return found;
}

export class MobileBridgeServer {
	readonly #port: number;
	readonly #host: string;
	readonly #addresses: () => readonly string[];
	#server: http.Server | null = null;
	#token = "";
	#bound = 0;
	#config: (() => Promise<MobileConfig | null>) | null = null;
	#directory: (() => string | null) | null = null;
	#session: (() => string | null) | null = null;
	#listeners = new Set<() => void>();
	#snapshot: MobileBridgeSnapshot = { running: false, urls: [], error: null };

	constructor(options: MobileBridgeOptions = {}) {
		this.#port = options.port ?? MOBILE_BRIDGE_PORT;
		this.#host = options.host ?? "0.0.0.0";
		this.#addresses = options.addresses ?? lanAddresses;
	}

	setConfigSource(source: () => Promise<MobileConfig | null>): void {
		this.#config = source;
	}

	setDirectorySource(source: () => string | null): void {
		this.#directory = source;
	}

	setSessionSource(source: () => string | null): void {
		this.#session = source;
	}

	subscribe(listener: () => void): () => void {
		this.#listeners.add(listener);
		return () => {
			this.#listeners.delete(listener);
		};
	}

	get state(): MobileBridgeSnapshot {
		return this.#snapshot;
	}

	async toggle(): Promise<MobileBridgeSnapshot> {
		if (this.#snapshot.running) {
			this.stop();
			return this.#snapshot;
		}
		await this.start();
		return this.#snapshot;
	}

	stop(): void {
		if (this.#server) {
			this.#server.closeAllConnections?.();
			this.#server.close();
			this.#server = null;
		}
		this.#token = "";
		this.#bound = 0;
		this.#publish({ running: false, urls: [], error: null });
	}

	refresh(): void {
		if (!this.#snapshot.running) return;
		this.#publish({ running: true, urls: this.#urls(), error: null });
	}

	async start(): Promise<void> {
		if (this.#server) return;
		this.#token = randomBytes(16).toString("hex");
		const server = http.createServer((req, res) => {
			void this.#handle(req, res);
		});
		this.#server = server;
		try {
			await new Promise<void>((resolve, reject) => {
				server.once("error", reject);
				server.listen(this.#port, this.#host, () => {
					server.off("error", reject);
					resolve();
				});
			});
		} catch (err) {
			this.#server = null;
			this.#token = "";
			const message = err instanceof Error ? err.message : String(err);
			this.#publish({ running: false, urls: [], error: message });
			return;
		}
		const address = server.address() as AddressInfo | null;
		this.#bound = address?.port ?? this.#port;
		this.#publish({ running: true, urls: this.#urls(), error: null });
	}

	#urls(): string[] {
		const port = this.#bound || this.#port;
		const query = this.#query();
		return this.#addresses().map((address) => `http://${address}:${port}/?${query}`);
	}

	#query(): string {
		const params = new URLSearchParams({ t: this.#token });
		const chatId = this.#session?.() ?? null;
		if (chatId) params.set("s", chatId);
		return params.toString();
	}

	#publish(snapshot: MobileBridgeSnapshot): void {
		this.#snapshot = snapshot;
		for (const listener of this.#listeners) listener();
	}

	async #handle(req: http.IncomingMessage, res: http.ServerResponse): Promise<void> {
		const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);
		if (url.searchParams.get("t") !== this.#token) {
			res.writeHead(401, { "content-type": "text/plain" });
			res.end("Unauthorized");
			return;
		}
		if (req.method === "GET" && url.pathname === "/") {
			res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
			res.end(getMobileHtml());
			return;
		}
		if (url.pathname.startsWith("/api/")) {
			await this.#proxy(req, res, url);
			return;
		}
		res.writeHead(404, { "content-type": "text/plain" });
		res.end("Not found");
	}

	async #proxy(req: http.IncomingMessage, res: http.ServerResponse, url: URL): Promise<void> {
		const config = this.#config ? await this.#config() : null;
		if (!config) {
			res.writeHead(503, { "content-type": "text/plain" });
			res.end("Kilo server is not ready");
			return;
		}
		const target = new URL(url.pathname.slice("/api".length) + url.search, config.baseUrl);
		target.searchParams.delete("t");
		const directory = this.#directory?.() ?? null;
		if (directory) target.searchParams.set("directory", directory);
		const headers: http.OutgoingHttpHeaders = {};
		for (const [key, value] of Object.entries(req.headers)) {
			if (value === undefined || HOP.has(key.toLowerCase())) continue;
			headers[key] = value;
		}
		headers.authorization = `Basic ${Buffer.from(`kilo:${config.password}`).toString("base64")}`;
		const upstream = http.request(target, { method: req.method, headers }, (response) => {
			const out: http.OutgoingHttpHeaders = {};
			for (const [key, value] of Object.entries(response.headers)) {
				if (value === undefined || HOP.has(key.toLowerCase())) continue;
				out[key] = value;
			}
			res.writeHead(response.statusCode ?? 502, out);
			response.pipe(res);
		});
		upstream.on("error", () => {
			if (res.headersSent) {
				res.end();
				return;
			}
			res.writeHead(502, { "content-type": "text/plain" });
			res.end("Bad gateway");
		});
		req.pipe(upstream);
	}
}
