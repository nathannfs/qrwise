"use server"

import { headers } from "next/headers"

import { auth } from "@/api/auth"
import { db } from "@/api/db"
import * as service from "@/api/qr-service"
import { type Period, isPeriod } from "@/lib/periods"
import { type QRInput, qrInputSchema } from "@/lib/qr-input"
import type { Analytics, QRCode } from "@/types"

// Next.js hides the message of an error thrown by a server action in
// production, so what the person needs to read goes back as a value.
type Result<T> = { ok: true; data: T } | { ok: false; message: string }

const NOT_FOUND = { ok: false, message: "Código não encontrado." } as const

async function requireUserId(): Promise<string> {
	const session = await auth.api.getSession({ headers: await headers() })
	if (!session) throw new Error("not signed in")
	return session.user.id
}

function parse(input: QRInput): Result<QRInput> {
	const parsed = qrInputSchema.safeParse(input)
	return parsed.success
		? { ok: true, data: parsed.data }
		: { ok: false, message: parsed.error.issues[0].message }
}

export async function createQRCode(input: QRInput): Promise<Result<QRCode>> {
	const userId = await requireUserId()
	const parsed = parse(input)
	if (!parsed.ok) return parsed
	try {
		return { ok: true, data: await service.createCode(db, userId, parsed.data) }
	} catch (error) {
		if (error instanceof service.PlanLimitError)
			return { ok: false, message: error.message }
		throw error
	}
}

export async function updateQRCode(id: string, input: QRInput): Promise<Result<QRInput>> {
	const userId = await requireUserId()
	const parsed = parse(input)
	if (!parsed.ok) return parsed
	return (await service.updateCode(db, userId, id, parsed.data)) ? parsed : NOT_FOUND
}

export async function deleteQRCode(id: string): Promise<Result<null>> {
	const userId = await requireUserId()
	return (await service.deleteCode(db, userId, id)) ? { ok: true, data: null } : NOT_FOUND
}

export async function getQRCodes(): Promise<QRCode[]> {
	return service.listCodes(db, await requireUserId())
}

export async function getQRCodeById(id: string): Promise<QRCode | null> {
	return service.findCode(db, await requireUserId(), id)
}

export async function getPlanUsage() {
	return service.planUsage(db, await requireUserId())
}

export async function getAnalytics(period: Period): Promise<Analytics> {
	const userId = await requireUserId()
	return service.readAnalytics(db, userId, isPeriod(period) ? period : 30)
}
