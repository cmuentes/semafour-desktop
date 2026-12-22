import http from "node:http";
import type { AddressInfo } from "node:net";

import { afterEach, describe, expect, it } from "vitest";

import { lanAddresses, MobileBridgeServer } from "./mobile-server";

type Fake = {
	url: string;
	auth: string | undefined;
	directory: string | null;
	close: () => Promise<void>;
};

const servers: MobileBridgeServer[] = [];
const fakes: Fake[] = [];

afterEach(async () => {
	for (const server of servers.splice(0)) server.stop();
	for (const fake of fakes.splice(0)) await fake.close();
});

async function listen(server: http.Server): Promise<string> {
	await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
	const address = server.address() as AddressInfo;
	return `http://127.0.0.1:${address.port}`;
}

async function fakeBackend(): Promise<Fake> {
	const fake: Fake = {
		url: "",
		auth: undefined,
		directory: null,
		close: async () => {},
	};
	const server = http.createServer((req, res) => {
		fake.auth = req.headers.authorization;
		const url = new URL(req.url ?? "/", "http://127.0.0.1");
		fake.directory = url.searchParams.get("directory");
		if (url.pathname === "/event") {
			res.writeHead(200, { "content-type": "text/event-stream" });
			res.write("data: hello\n\n");
			res.end();
			return;
		}
		if (url.pathname === "/session") {
			res.writeHead(200, { "content-type": "application/json" });
			res.end(JSON.stringify({ ok: true, path: url.pathname }));
			return;
		}
		res.writeHead(404);
		res.end();
	});
	fake.url = await listen(server);
	fake.close = () =>
		new Promise((resolve, reject) => {
			server.close((err) => (err ? reject(err) : resolve()));
		});
	fakes.push(fake);
	return fake;
}

async function startBridge(backend?: Fake): Promise<{ server: MobileBridgeServer; token: string }> {
	const server = new MobileBridgeServer({
		port: 0,
		host: "127.0.0.1",
		addresses: () => ["127.0.0.1"],
	});
	servers.push(server);
	if (backend) {
		server.setConfigSource(async () => ({ baseUrl: backend.url, password: "secret" }));
	}
	server.setDirectorySource(() => "/work/repo");
	server.setSessionSource(() => "chat-1");
	await server.start();
	const url = new URL(server.state.urls[0] ?? "http://127.0.0.1/");
	return { server, token: url.searchParams.get("t") ?? "" };
}

describe("MobileBridgeServer", () => {
	it("rejects requests without the start token", async () => {
		const { server } = await startBridge();
		const origin = new URL(server.state.urls[0] ?? "").origin;
		const response = await fetch(`${origin}/`);
		expect(response.status).toBe(401);
	});

	it("serves the phone HTML when the token matches", async () => {
		const { server, token } = await startBridge();
		const origin = new URL(server.state.urls[0] ?? "").origin;
		const response = await fetch(`${origin}/?t=${token}`);
		expect(response.status).toBe(200);
		expect(await response.text()).toContain("/api/event");
		expect(server.state.urls[0]).toContain("s=chat-1");
	});

	it("proxies /api with Basic auth and the focused directory", async () => {
		const backend = await fakeBackend();
		const { server, token } = await startBridge(backend);
		const origin = new URL(server.state.urls[0] ?? "").origin;
		const response = await fetch(`${origin}/api/session?t=${token}`);
		expect(response.status).toBe(200);
		expect(await response.json()).toEqual({ ok: true, path: "/session" });
		expect(backend.auth).toBe(`Basic ${Buffer.from("kilo:secret").toString("base64")}`);
		expect(backend.directory).toBe("/work/repo");
	});

	it("pipes SSE from the loopback backend", async () => {
		const backend = await fakeBackend();
		const { server, token } = await startBridge(backend);
		const origin = new URL(server.state.urls[0] ?? "").origin;
		const response = await fetch(`${origin}/api/event?t=${token}`);
		expect(response.headers.get("content-type")).toContain("text/event-stream");
		expect(await response.text()).toContain("data: hello");
	});

	it("surfaces a bind failure as error", async () => {
		const blocker = http.createServer();
		const origin = await listen(blocker);
		const port = Number(new URL(origin).port);
		const server = new MobileBridgeServer({
			port,
			host: "127.0.0.1",
			addresses: () => ["127.0.0.1"],
		});
		servers.push(server);
		await server.start();
		expect(server.state.running).toBe(false);
		expect(server.state.error).toBeTruthy();
		await new Promise<void>((resolve, reject) => {
			blocker.close((err) => (err ? reject(err) : resolve()));
		});
	});

	it("returns 404 for unknown paths and 503 when the Kilo server is missing", async () => {
		const { server, token } = await startBridge();
		const origin = new URL(server.state.urls[0] ?? "").origin;
		expect((await fetch(`${origin}/missing?t=${token}`)).status).toBe(404);
		expect((await fetch(`${origin}/api/session?t=${token}`)).status).toBe(503);
	});

	it("returns 502 when the loopback backend is down", async () => {
		const server = new MobileBridgeServer({
			port: 0,
			host: "127.0.0.1",
			addresses: () => ["127.0.0.1"],
		});
		servers.push(server);
		server.setConfigSource(async () => ({
			baseUrl: "http://127.0.0.1:1",
			password: "secret",
		}));
		await server.start();
		const token = new URL(server.state.urls[0] ?? "").searchParams.get("t");
		const origin = new URL(server.state.urls[0] ?? "").origin;
		expect((await fetch(`${origin}/api/session?t=${token}`)).status).toBe(502);
	});

	it("toggles off and ignores refresh while stopped", async () => {
		const { server } = await startBridge();
		server.refresh();
		await server.toggle();
		expect(server.state.running).toBe(false);
		server.refresh();
		expect(server.state.urls).toEqual([]);
		await server.start();
		await server.start();
		expect(server.state.running).toBe(true);
	});

	it("lists non-internal IPv4 addresses", () => {
		expect(Array.isArray(lanAddresses())).toBe(true);
	});
});
