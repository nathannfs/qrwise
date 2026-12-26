import { eq } from "drizzle-orm"
import { type NextRequest, NextResponse, after } from "next/server"

import { db } from "@/api/db"
import { qrCodeClicks, qrCodes } from "@/api/db/schema"
import { env } from "@/api/env"
import { isCodeId, isWebUrl } from "@/lib/qr-input"
import { demoNoticePage, visitorHash } from "@/lib/scan"

// Where a dynamic code points to. A scan is counted here and nowhere else: the
// old version counted one every time the image was drawn, so owners inflated
// their own numbers just by opening the dashboard.
export async function GET(
	request: NextRequest,
	{ params }: { params: Promise<{ id: string }> },
) {
	const { id } = await params
	const [code] = isCodeId(id)
		? await db
				.select({ url: qrCodes.url })
				.from(qrCodes)
				.where(eq(qrCodes.id, id))
				.limit(1)
		: []

	if (!code || !isWebUrl(code.url)) {
		return new NextResponse("código não encontrado", { status: 404 })
	}

	const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? ""
	const userAgent = request.headers.get("user-agent") ?? ""

	// The person is standing there with the phone up, so the redirect does not
	// wait for the insert. `after` keeps the serverless function alive until the
	// row is written; a loose promise could be frozen halfway and lose the scan.
	after(async () => {
		try {
			await db.insert(qrCodeClicks).values({
				qrCodeId: id,
				visitorHash: visitorHash({
					secret: env.BETTER_AUTH_SECRET,
					codeId: id,
					ip,
					userAgent,
				}),
				userAgent: userAgent.slice(0, 500),
				country: request.headers.get("x-vercel-ip-country"),
			})
		} catch (error) {
			console.error("[r] could not record the scan:", error)
		}
	})

	if (env.DEMO_MODE) {
		return new NextResponse(demoNoticePage(code.url), {
			headers: {
				"Content-Type": "text/html; charset=utf-8",
				"Cache-Control": "no-store",
				"Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'",
			},
		})
	}

	return NextResponse.redirect(code.url, {
		status: 302,
		headers: { "Cache-Control": "no-store" },
	})
}
