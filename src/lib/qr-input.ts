import { z } from "zod"

export function isWebUrl(value: string): boolean {
	try {
		const { protocol, hostname } = new URL(value)
		return (protocol === "https:" || protocol === "http:") && hostname.includes(".")
	} catch {
		return false
	}
}

// Server actions are public endpoints: whatever the form sends can be replaced
// by hand. Only these two fields survive the parse, so nobody can slip in
// another owner, and `javascript:` never becomes a redirect target.
export const qrInputSchema = z.object({
	name: z
		.string()
		.trim()
		.min(1, "Dê um nome ao código.")
		.max(80, "O nome passa de 80 letras."),
	url: z
		.string()
		.trim()
		.max(2048, "O endereço é longo demais.")
		.refine(isWebUrl, "Use um endereço completo, começando com https://"),
})

export type QRInput = z.infer<typeof qrInputSchema>

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function isCodeId(value: string): boolean {
	return UUID.test(value)
}
