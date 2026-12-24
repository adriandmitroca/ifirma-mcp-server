import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createServer } from "../src/server.js";

async function connect() {
	const server = createServer({
		username: "test@example.com",
		keys: { faktura: "0123456789abcdef" },
	});
	const client = new Client({ name: "test", version: "1.0.0" });
	const [clientTransport, serverTransport] =
		InMemoryTransport.createLinkedPair();
	await Promise.all([
		server.connect(serverTransport),
		client.connect(clientTransport),
	]);
	return client;
}

describe("createServer", () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it("sends server instructions to the client", async () => {
		const client = await connect();

		expect(client.getInstructions()).toContain("iFirma.pl accounting API");
	});

	it.each([
		["prz_faktura_kraj", "fakturakraj"],
		["prz_eksport_dost_uslug_nie_ue", "fakturaeksportuslug"],
	])("submits %s to KSeF through %s", async (invoiceType, path) => {
		const mockFetch = vi
			.fn()
			.mockResolvedValue(new Response('{"response":{"Kod":0}}'));
		vi.stubGlobal("fetch", mockFetch);
		const client = await connect();

		await client.callTool({
			name: "send_invoice_ksef",
			arguments: { invoiceId: 1, invoiceType },
		});

		expect(mockFetch.mock.calls[0][0]).toBe(
			`https://www.ifirma.pl/iapi/${path}/ksef/send/1.json`,
		);
		expect(mockFetch.mock.calls[0][1].body).toBe('{"DataWysylki":null}');
	});
});
