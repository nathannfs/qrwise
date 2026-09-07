"use server"

import { and, count, countDistinct, desc, eq, max } from "drizzle-orm"
import { headers } from "next/headers"
import { revalidatePath } from "next/cache"
import { auth } from "@/api/auth"
import { db } from "@/api/db"
import { PLAN_LIMITS, qrCodeClicks, qrCodes, users } from "@/api/db/schema"
import type { QRCode } from "@/types"

async function requireUser() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) throw new Error("not signed in")
  return session.user
}

// O total e o de únicos saem da tabela de cliques, e não de um contador na
// linha do QR code. Contador guardado sai do lugar quando uma escrita falha no
// meio, e aí o painel mostra número que não bate com a lista.
function analyticsOf(qrCodeId: string) {
  return db
    .select({
      totalClicks: count(),
      uniqueClicks: countDistinct(qrCodeClicks.visitorHash),
      lastClicked: max(qrCodeClicks.clickedAt),
    })
    .from(qrCodeClicks)
    .where(eq(qrCodeClicks.qrCodeId, qrCodeId))
}

type Row = typeof qrCodes.$inferSelect

function toQRCode(
  row: Row,
  analytics: { totalClicks: number; uniqueClicks: number; lastClicked: Date | null },
): QRCode {
  return {
    id: row.id,
    userId: row.userId,
    name: row.name,
    url: row.url,
    qrCodeUrl: `/r/${row.id}`,
    isDynamic: row.isDynamic,
    customColors: row.colors ?? undefined,
    analytics: {
      totalClicks: analytics.totalClicks,
      uniqueClicks: analytics.uniqueClicks,
      lastClicked: analytics.lastClicked ?? undefined,
    },
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  }
}

export async function createQRCode(data: {
  name: string
  url: string
  isDynamic?: boolean
}): Promise<QRCode> {
  const user = await requireUser()

  const [{ used }] = await db
    .select({ used: count() })
    .from(qrCodes)
    .where(eq(qrCodes.userId, user.id))

  const limit = PLAN_LIMITS[(user as { plan?: "free" | "pro" }).plan ?? "free"]
  if (used >= limit) {
    throw new Error(`o plano atual permite ${limit} códigos`)
  }

  const [row] = await db
    .insert(qrCodes)
    .values({
      userId: user.id,
      name: data.name,
      url: data.url,
      isDynamic: data.isDynamic ?? true,
    })
    .returning()

  revalidatePath("/dashboard")
  return toQRCode(row, { totalClicks: 0, uniqueClicks: 0, lastClicked: null })
}

export async function getQRCodes(): Promise<QRCode[]> {
  const user = await requireUser()

  // Uma consulta com agregação por código, em vez de uma por linha: a lista do
  // painel pedia N+1 chamadas ao Firestore e o tempo crescia com o uso.
  const rows = await db
    .select({
      qr: qrCodes,
      totalClicks: count(qrCodeClicks.id),
      uniqueClicks: countDistinct(qrCodeClicks.visitorHash),
      lastClicked: max(qrCodeClicks.clickedAt),
    })
    .from(qrCodes)
    .leftJoin(qrCodeClicks, eq(qrCodeClicks.qrCodeId, qrCodes.id))
    .where(eq(qrCodes.userId, user.id))
    .groupBy(qrCodes.id)
    .orderBy(desc(qrCodes.createdAt))

  return rows.map((r) =>
    toQRCode(r.qr, {
      totalClicks: r.totalClicks,
      uniqueClicks: r.uniqueClicks,
      lastClicked: r.lastClicked,
    }),
  )
}

export async function getQRCodeById(id: string): Promise<QRCode | null> {
  const user = await requireUser()

  const [row] = await db
    .select()
    .from(qrCodes)
    .where(and(eq(qrCodes.id, id), eq(qrCodes.userId, user.id)))
    .limit(1)

  if (!row) return null

  const [analytics] = await analyticsOf(row.id)
  return toQRCode(row, analytics)
}

export async function updateQRCode(
  id: string,
  data: { name?: string; url?: string; isDynamic?: boolean },
): Promise<void> {
  const user = await requireUser()

  await db
    .update(qrCodes)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(qrCodes.id, id), eq(qrCodes.userId, user.id)))

  revalidatePath("/dashboard")
  revalidatePath(`/qr-codes/${id}`)
}

export async function deleteQRCode(id: string): Promise<void> {
  const user = await requireUser()

  // Os cliques somem junto pelo `on delete cascade` da chave estrangeira.
  await db
    .delete(qrCodes)
    .where(and(eq(qrCodes.id, id), eq(qrCodes.userId, user.id)))

  revalidatePath("/dashboard")
}

export async function getPlanUsage(): Promise<{ used: number; limit: number }> {
  const user = await requireUser()
  const [{ used }] = await db
    .select({ used: count() })
    .from(qrCodes)
    .where(eq(qrCodes.userId, user.id))
  return { used, limit: PLAN_LIMITS[(user as { plan?: "free" | "pro" }).plan ?? "free"] }
}

export async function updatePlan(plan: "free" | "pro"): Promise<void> {
  const user = await requireUser()
  await db.update(users).set({ plan, updatedAt: new Date() }).where(eq(users.id, user.id))
  revalidatePath("/settings")
}
