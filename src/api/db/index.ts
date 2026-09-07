import { drizzle } from "drizzle-orm/postgres-js"
import postgres from "postgres"
import { env } from "../env"
import * as schema from "./schema"

// `prepare: false` porque o pooler não mantém a mesma sessão entre chamadas, e
// statement preparado morre junto com ela.
const client = postgres(env.DATABASE_URL, { prepare: false })

export const db = drizzle(client, { schema })
export { schema }
