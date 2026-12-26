import { betterAuth } from "better-auth"
import { drizzleAdapter } from "better-auth/adapters/drizzle"
import { APIError, createAuthMiddleware, getSessionFromCtx } from "better-auth/api"
import { nextCookies } from "better-auth/next-js"

import { db, schema } from "./db"
import { env } from "./env"

// The demo account is shared by every visitor, so one of them must not be able
// to rename it, change its password or sign the others out.
const DEMO_LOCKED = new Set([
	"/update-user",
	"/change-email",
	"/change-password",
	"/delete-user",
	"/revoke-session",
	"/revoke-sessions",
	"/revoke-other-sessions",
])

export const auth = betterAuth({
	database: drizzleAdapter(db, {
		provider: "pg",
		schema: {
			user: schema.users,
			session: schema.sessions,
			account: schema.accounts,
			verification: schema.verifications,
		},
	}),
	secret: env.BETTER_AUTH_SECRET,
	baseURL: env.BETTER_AUTH_URL,
	emailAndPassword: { enabled: true },
	hooks: {
		before: createAuthMiddleware(async (ctx) => {
			if (!env.DEMO_MODE || !DEMO_LOCKED.has(ctx.path)) return
			const session = await getSessionFromCtx(ctx)
			if (session?.user.email === env.DEMO_EMAIL) {
				throw new APIError("FORBIDDEN", {
					message: "A conta de demonstração não pode ser alterada.",
				})
			}
		}),
	},
	user: {
		additionalFields: {
			plan: { type: "string", input: false },
			stripeCustomerId: { type: "string", input: false, required: false },
			stripeSubscriptionId: { type: "string", input: false, required: false },
		},
	},
	// Must stay last: it is what lets a server action write the session cookie.
	plugins: [nextCookies()],
})

export type AuthSession = typeof auth.$Infer.Session
