import { getSessionCookie } from "better-auth/cookies"
import { type NextRequest, NextResponse } from "next/server"

// Only spares a signed-out visitor from an empty dashboard. The real check runs
// in every server action, against the session in the database.
export function middleware(request: NextRequest) {
	if (getSessionCookie(request)) return NextResponse.next()
	return NextResponse.redirect(new URL("/login", request.url))
}

export const config = {
	matcher: ["/dashboard/:path*", "/qr-codes/:path*"],
}
