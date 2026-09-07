import { betterAuth } from "better-auth"
import { drizzleAdapter } from "better-auth/adapters/drizzle"
import { nextCookies } from "better-auth/next-js"
import { db, schema } from "./db"
import { env } from "./env"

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
  user: {
    additionalFields: {
      plan: { type: "string", input: false },
      stripeCustomerId: { type: "string", input: false, required: false },
      stripeSubscriptionId: { type: "string", input: false, required: false },
    },
  },
  // Último da lista: é o que deixa uma server action gravar o cookie da sessão.
  plugins: [nextCookies()],
})

export type AuthSession = typeof auth.$Infer.Session
