import { eq } from "drizzle-orm"
import { type NextRequest, NextResponse } from "next/server"
import QRCode from "qrcode"

import { db } from "@/api/db"
import { qrCodes } from "@/api/db/schema"
import { env } from "@/api/env"
import { isCodeId } from "@/lib/qr-input"

// The image of the code. It does not count a scan: the owner's dashboard is
// what draws it.
export async function GET(
	_request: NextRequest,
	{ params }: { params: Promise<{ id: string }> },
) {
	const { id } = await params
	const [code] = isCodeId(id)
		? await db
				.select({
					url: qrCodes.url,
					isDynamic: qrCodes.isDynamic,
					colors: qrCodes.colors,
				})
				.from(qrCodes)
				.where(eq(qrCodes.id, id))
				.limit(1)
		: []

	if (!code) {
		return new NextResponse("código não encontrado", { status: 404 })
	}

	// A dynamic code carries the redirect address, which is why the destination
	// can change after the code is already printed.
	const target = code.isDynamic
		? new URL(`/r/${id}`, env.BETTER_AUTH_URL).toString()
		: code.url
	const svg = await QRCode.toString(target, {
		type: "svg",
		width: 300,
		margin: 2,
		color: {
			dark: code.colors?.foreground ?? "#000000",
			light: code.colors?.background ?? "#FFFFFF",
		},
	})

	return new NextResponse(svg, {
		headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=3600" },
	})
}
