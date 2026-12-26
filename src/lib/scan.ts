import { createHmac } from "node:crypto"

// A bare SHA-256 of an IPv4 address can be reversed by trying all four billion
// of them. The secret key closes that door, and mixing in the code id stops
// anyone from following one visitor across different codes.
export function visitorHash(input: {
	secret: string
	codeId: string
	ip: string
	userAgent: string
}): string {
	return createHmac("sha256", input.secret)
		.update(`${input.codeId}|${input.ip}|${input.userAgent}`)
		.digest("hex")
}

const ENTITIES: Record<string, string> = {
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	'"': "&quot;",
	"'": "&#39;",
}

function escapeHtml(value: string): string {
	return value.replace(/[&<>"']/g, (char) => ENTITIES[char] ?? char)
}

// The public demo lets strangers create codes on this domain. Showing where the
// code leads, and asking for a click, keeps it from being used to disguise links.
export function demoNoticePage(destination: string): string {
	const url = escapeHtml(destination)
	const host = escapeHtml(new URL(destination).host)
	return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Código de demonstração</title>
<style>
body{margin:0;min-height:100vh;display:grid;place-items:center;font:16px/1.5 system-ui,sans-serif;background:#f9fafb;color:#111827}
main{max-width:26rem;padding:1.5rem}
a{display:inline-block;margin-top:1rem;padding:.75rem 1.25rem;border-radius:.5rem;background:#1d4ed8;color:#fff;text-decoration:none}
strong{overflow-wrap:anywhere}
</style>
</head>
<body>
<main>
<h1>Leitura contada</h1>
<p>Este código foi criado na demonstração do QRWise e leva para <strong>${host}</strong>. Fora da demonstração, o redirecionamento é direto.</p>
<a href="${url}" rel="nofollow noreferrer">Continuar para ${host}</a>
</main>
</body>
</html>`
}
