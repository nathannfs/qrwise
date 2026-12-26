"use server"

import { headers } from "next/headers"

import { auth } from "@/api/auth"
import { db } from "@/api/db"
import { env } from "@/api/env"
import { refreshSample } from "@/api/qr-service"

// Signs in to the shared account. The password never reaches the browser: it
// lives in the environment and is spent here, on the server. The caller does a
// full page load afterwards, because the client session store does not notice a
// cookie written by a server action.
export async function signInAsVisitor() {
	if (!env.DEMO_MODE) throw new Error("entrada de visitante desligada")

	await refreshSample(db, env.DEMO_EMAIL)
	await auth.api.signInEmail({
		body: { email: env.DEMO_EMAIL, password: env.DEMO_PASSWORD },
		headers: await headers(),
	})
}
