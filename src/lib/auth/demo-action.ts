"use server"

import { headers } from "next/headers"

import { auth } from "@/api/auth"
import { env } from "@/api/env"

// Signs in to the shared account. The password never reaches the browser: it
// lives in the environment and is spent here, on the server. The caller does a
// full page load afterwards, because the client session store does not notice a
// cookie written by a server action.
export async function signInAsVisitor() {
	if (!env.DEMO_MODE) throw new Error("entrada de visitante desligada")

	await auth.api.signInEmail({
		body: { email: env.DEMO_EMAIL, password: env.DEMO_PASSWORD },
		headers: await headers(),
	})
}
