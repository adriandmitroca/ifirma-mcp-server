import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { IfirmaClient } from "../client/api.js";
import { wrapToolHandler } from "../utils/errors.js";
import { INVOICE_PATH_MAP } from "./invoices.js";

export function registerKsefTools(server: McpServer, client: IfirmaClient) {
	server.tool(
		"send_invoice_ksef",
		"Submit an invoice to KSeF (Krajowy System e-Faktur — Poland's national e-invoicing system). The invoice must be issued first before submitting to KSeF.",
		{
			invoiceId: z.number().describe("Invoice ID to submit to KSeF"),
			invoiceType: z
				.enum(
					Object.keys(INVOICE_PATH_MAP) as [
						keyof typeof INVOICE_PATH_MAP,
						...(keyof typeof INVOICE_PATH_MAP)[],
					],
				)
				.describe("Rodzaj value returned by list_invoices"),
		},
		(input) =>
			wrapToolHandler(() =>
				client.request({
					method: "POST",
					path: `${INVOICE_PATH_MAP[input.invoiceType]}/ksef/send/${input.invoiceId}.json`,
					keyName: "faktura",
					body: { DataWysylki: null },
				}),
			),
	);
}
