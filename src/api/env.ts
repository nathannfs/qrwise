import { z } from "zod"

const schema = z.object({
  DATABASE_URL: z.url(),
  BETTER_AUTH_SECRET: z.string().min(32),
  BETTER_AUTH_URL: z.url(),
  DEMO_MODE: z
    .string()
    .optional()
    .default("")
    .transform((v) => v === "true" || v === "1"),
  DEMO_EMAIL: z.string().optional().default(""),
  DEMO_PASSWORD: z.string().optional().default(""),
})

const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL

export const env = schema.parse({
  ...process.env,
  BETTER_AUTH_URL:
    process.env.BETTER_AUTH_URL ?? (vercelUrl ? `https://${vercelUrl}` : undefined),
})
