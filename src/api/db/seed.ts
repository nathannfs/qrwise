import { createHash, randomUUID } from "node:crypto"
import { eq } from "drizzle-orm"
import { auth } from "../auth"
import { env } from "../env"
import { db } from "./index"
import { qrCodeClicks, qrCodes, users } from "./schema"

const CODIGOS = [
  { name: "Cardápio da mesa", url: "https://exemplo.com.br/cardapio", dias: 45, base: 22 },
  { name: "Wi-Fi do salão", url: "https://exemplo.com.br/wifi", dias: 60, base: 9 },
  { name: "Avaliação no Google", url: "https://exemplo.com.br/avaliar", dias: 30, base: 6 },
  { name: "Catálogo de inverno", url: "https://exemplo.com.br/catalogo", dias: 21, base: 14 },
  { name: "Folheto da feira", url: "https://exemplo.com.br/feira", dias: 12, base: 31 },
]

const AGENTES = [
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15",
  "Mozilla/5.0 (Linux; Android 15; SM-A546E) AppleWebKit/537.36",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
]
const PAISES = ["BR", "BR", "BR", "PT", "US"]

async function main() {
  if (!env.DEMO_EMAIL || !env.DEMO_PASSWORD) {
    throw new Error("defina DEMO_EMAIL e DEMO_PASSWORD antes de semear")
  }

  const [existente] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, env.DEMO_EMAIL))
    .limit(1)

  let userId = existente?.id

  if (!userId) {
    // Passa pelo Better Auth para a senha ser gravada com o mesmo hash que a
    // entrada usa para conferir.
    const criado = await auth.api.signUpEmail({
      body: { email: env.DEMO_EMAIL, password: env.DEMO_PASSWORD, name: "Visitante" },
    })
    userId = criado.user.id
    console.log("visitante criado")
  } else {
    console.log("visitante já existe")
  }

  // O plano pro é o que deixa o visitante criar código sem esbarrar no limite
  // de 5 do gratuito logo no primeiro clique.
  await db.update(users).set({ plan: "pro" }).where(eq(users.id, userId))

  await db.delete(qrCodes).where(eq(qrCodes.userId, userId))

  for (const item of CODIGOS) {
    const [codigo] = await db
      .insert(qrCodes)
      .values({ userId, name: item.name, url: item.url, isDynamic: true })
      .returning()

    // Cliques espalhados no passado, com visitantes repetidos de propósito: sem
    // repetição o total e o de únicos ficam iguais e o gráfico não mostra nada.
    const cliques = []
    for (let dia = item.dias; dia >= 0; dia--) {
      const doDia = Math.max(0, Math.round(item.base * (0.4 + Math.random())) - Math.floor(dia / 10))
      for (let i = 0; i < doDia; i++) {
        const quando = new Date()
        quando.setDate(quando.getDate() - dia)
        quando.setHours(8 + Math.floor(Math.random() * 13), Math.floor(Math.random() * 60))
        cliques.push({
          qrCodeId: codigo.id,
          visitorHash: createHash("sha256")
            .update(`visitante-${Math.floor(Math.random() * Math.max(3, doDia * 4))}`)
            .digest("hex"),
          userAgent: AGENTES[Math.floor(Math.random() * AGENTES.length)],
          country: PAISES[Math.floor(Math.random() * PAISES.length)],
          clickedAt: quando,
        })
      }
    }

    if (cliques.length > 0) {
      await db.insert(qrCodeClicks).values(cliques)
    }
    console.log(`${item.name}: ${cliques.length} cliques`)
  }

  console.log("pronto")
  process.exit(0)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
