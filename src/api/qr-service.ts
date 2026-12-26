import type { PostgresJsDatabase } from "drizzle-orm/postgres-js"
import {
	and,
	count,
	countDistinct,
	desc,
	eq,
	gte,
	inArray,
	lte,
	max,
	sql,
} from "drizzle-orm"

import * as schema from "./db/schema"

import { type Period, changePercent, dayIn, fillDays, shiftDay } from "@/lib/periods"
import { PLANS } from "@/lib/plans"
import { type QRInput, isCodeId } from "@/lib/qr-input"
import type { Analytics, QRCode } from "@/types"

const { qrCodes, qrCodeClicks, users } = schema

export type Db = PostgresJsDatabase<typeof schema>

type Row = typeof qrCodes.$inferSelect
type Totals = { totalClicks: number; uniqueClicks: number; lastClicked: Date | null }

function toQRCode(row: Row, totals: Totals): QRCode {
	return {
		id: row.id,
		name: row.name,
		url: row.url,
		isDynamic: row.isDynamic,
		analytics: {
			totalClicks: totals.totalClicks,
			uniqueClicks: totals.uniqueClicks,
			lastClicked: totals.lastClicked ?? undefined,
		},
		createdAt: row.createdAt,
		updatedAt: row.updatedAt,
	}
}

export class PlanLimitError extends Error {
	constructor(readonly limit: number) {
		super(`O seu plano permite ${limit} códigos.`)
	}
}

export async function createCode(
	db: Db,
	userId: string,
	input: QRInput,
): Promise<QRCode> {
	return db.transaction(async (tx) => {
		// Locking the owner row makes two simultaneous requests take turns. Without
		// it both would count four codes and both would insert the fifth.
		const [owner] = await tx
			.select({ plan: users.plan })
			.from(users)
			.where(eq(users.id, userId))
			.for("update")
		if (!owner) throw new Error("user not found")

		const [{ used }] = await tx
			.select({ used: count() })
			.from(qrCodes)
			.where(eq(qrCodes.userId, userId))
		const limit = PLANS[owner.plan].codeLimit
		if (used >= limit) throw new PlanLimitError(limit)

		const [row] = await tx
			.insert(qrCodes)
			.values({ userId, name: input.name, url: input.url })
			.returning()
		return toQRCode(row, { totalClicks: 0, uniqueClicks: 0, lastClicked: null })
	})
}

function codesWithTotals(db: Db) {
	return db
		.select({
			code: qrCodes,
			totalClicks: count(qrCodeClicks.id),
			uniqueClicks: countDistinct(qrCodeClicks.visitorHash),
			lastClicked: max(qrCodeClicks.clickedAt),
		})
		.from(qrCodes)
		.leftJoin(qrCodeClicks, eq(qrCodeClicks.qrCodeId, qrCodes.id))
}

export async function listCodes(db: Db, userId: string): Promise<QRCode[]> {
	const rows = await codesWithTotals(db)
		.where(eq(qrCodes.userId, userId))
		.groupBy(qrCodes.id)
		.orderBy(desc(qrCodes.createdAt))
	return rows.map((row) => toQRCode(row.code, row))
}

export async function findCode(
	db: Db,
	userId: string,
	id: string,
): Promise<QRCode | null> {
	if (!isCodeId(id)) return null
	const [row] = await codesWithTotals(db)
		.where(and(eq(qrCodes.id, id), eq(qrCodes.userId, userId)))
		.groupBy(qrCodes.id)
	return row ? toQRCode(row.code, row) : null
}

export async function updateCode(
	db: Db,
	userId: string,
	id: string,
	input: QRInput,
): Promise<boolean> {
	if (!isCodeId(id)) return false
	const changed = await db
		.update(qrCodes)
		.set({ name: input.name, url: input.url, updatedAt: new Date() })
		.where(and(eq(qrCodes.id, id), eq(qrCodes.userId, userId)))
		.returning({ id: qrCodes.id })
	return changed.length === 1
}

export async function deleteCode(db: Db, userId: string, id: string): Promise<boolean> {
	if (!isCodeId(id)) return false
	const removed = await db
		.delete(qrCodes)
		.where(and(eq(qrCodes.id, id), eq(qrCodes.userId, userId)))
		.returning({ id: qrCodes.id })
	return removed.length === 1
}

export async function planUsage(db: Db, userId: string) {
	const [row] = await db
		.select({ plan: users.plan, used: count(qrCodes.id) })
		.from(users)
		.leftJoin(qrCodes, eq(qrCodes.userId, users.id))
		.where(eq(users.id, userId))
		.groupBy(users.id)
	const plan = row?.plan ?? "free"
	return { plan, used: row?.used ?? 0, limit: PLANS[plan].codeLimit }
}

const localDay = sql<string>`to_char((${qrCodeClicks.clickedAt} at time zone 'UTC') at time zone 'America/Sao_Paulo', 'YYYY-MM-DD')`
const device = sql<string>`case
  when ${qrCodeClicks.userAgent} ilike '%iphone%' or ${qrCodeClicks.userAgent} ilike '%ipad%' then 'iPhone e iPad'
  when ${qrCodeClicks.userAgent} ilike '%android%' then 'Android'
  when coalesce(${qrCodeClicks.userAgent}, '') = '' then 'Não informado'
  else 'Computador' end`

export async function readAnalytics(
	db: Db,
	userId: string,
	period: Period,
	now = new Date(),
): Promise<Analytics> {
	const today = dayIn(now)
	const start = shiftDay(today, 1 - period)
	const scansBetween = (from: string, to: string) =>
		and(eq(qrCodes.userId, userId), gte(localDay, from), lte(localDay, to))
	const inPeriod = scansBetween(start, today)
	const scans = count(qrCodeClicks.id)

	const totals = (where: ReturnType<typeof and>) =>
		db
			.select({ scans, visitors: countDistinct(qrCodeClicks.visitorHash) })
			.from(qrCodeClicks)
			.innerJoin(qrCodes, eq(qrCodes.id, qrCodeClicks.qrCodeId))
			.where(where)
	const grouped = (label: typeof device) =>
		db
			.select({ label, scans })
			.from(qrCodeClicks)
			.innerJoin(qrCodes, eq(qrCodes.id, qrCodeClicks.qrCodeId))
			.where(inPeriod)
			.groupBy(sql`1`)
			.orderBy(desc(scans))

	const [[current], [previous], days, devices, countries, codes] = await Promise.all([
		totals(inPeriod),
		totals(scansBetween(shiftDay(start, -period), shiftDay(start, -1))),
		grouped(localDay),
		grouped(device),
		grouped(sql<string>`coalesce(${qrCodeClicks.country}, '')`).limit(5),
		db
			.select({ id: qrCodes.id, label: qrCodes.name, scans })
			.from(qrCodeClicks)
			.innerJoin(qrCodes, eq(qrCodes.id, qrCodeClicks.qrCodeId))
			.where(inPeriod)
			.groupBy(qrCodes.id)
			.orderBy(desc(scans))
			.limit(5),
	])

	return {
		scans: current.scans,
		visitors: current.visitors,
		change: changePercent(current.scans, previous.scans),
		days: fillDays(
			days.map((row) => ({ day: row.label, scans: row.scans })),
			today,
			period,
		),
		devices,
		countries,
		codes,
	}
}

const DAY_MS = 24 * 60 * 60 * 1000

// The sample scans have fixed dates, so an untouched demo would show an empty
// month. Moving them forward by whole days keeps the shape of the chart. The
// lock stops two visitors arriving together from moving them twice.
export async function refreshSample(
	db: Db,
	email: string,
	now = new Date(),
): Promise<number> {
	return db.transaction(async (tx) => {
		const [owner] = await tx
			.select({ id: users.id })
			.from(users)
			.where(eq(users.email, email))
			.for("update")
		if (!owner) return 0

		const [{ last }] = await tx
			.select({ last: max(qrCodeClicks.clickedAt) })
			.from(qrCodeClicks)
			.innerJoin(qrCodes, eq(qrCodes.id, qrCodeClicks.qrCodeId))
			.where(eq(qrCodes.userId, owner.id))
		const days = last ? Math.floor((now.getTime() - last.getTime()) / DAY_MS) : 0
		if (days < 1) return 0

		const codes = tx
			.select({ id: qrCodes.id })
			.from(qrCodes)
			.where(eq(qrCodes.userId, owner.id))
		await tx
			.update(qrCodeClicks)
			.set({ clickedAt: sql`${qrCodeClicks.clickedAt} + ${days} * interval '1 day'` })
			.where(inArray(qrCodeClicks.qrCodeId, codes))
		return days
	})
}
