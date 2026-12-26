import { randomUUID } from "node:crypto"

import { drizzle } from "drizzle-orm/postgres-js"
import { migrate } from "drizzle-orm/postgres-js/migrator"
import postgres from "postgres"
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"

import * as schema from "@/api/db/schema"
import * as service from "@/api/qr-service"
import { PLANS } from "@/lib/plans"

const client = postgres(process.env.DATABASE_URL as string)
const db = drizzle(client, { schema })
const menu = { name: "Menu", url: "https://example.com/menu" }

async function newUser(plan: "free" | "pro" = "free") {
	const id = randomUUID()
	await db
		.insert(schema.users)
		.values({ id, name: "Ana", email: `${id}@example.com`, plan })
	return id
}

async function scan(
	qrCodeId: string,
	clickedAt: string,
	visitorHash: string,
	userAgent = "",
) {
	await db.insert(schema.qrCodeClicks).values({
		qrCodeId,
		visitorHash,
		userAgent,
		country: "BR",
		clickedAt: new Date(clickedAt),
	})
}

beforeAll(async () => {
	await migrate(db, { migrationsFolder: "src/api/db/migrations" })
})
beforeEach(async () => {
	await db.delete(schema.users)
})
afterAll(async () => {
	await client.end()
})

describe("codes", () => {
	it("does not let two simultaneous requests pass the plan limit", async () => {
		const user = await newUser()
		const results = await Promise.allSettled(
			Array.from({ length: 12 }, () => service.createCode(db, user, menu)),
		)
		expect(results.filter((result) => result.status === "fulfilled")).toHaveLength(
			PLANS.free.codeLimit,
		)
		expect(await service.planUsage(db, user)).toEqual({ plan: "free", used: 5, limit: 5 })
	})

	it("hides, protects and keeps the code of another person", async () => {
		const [owner, stranger] = [await newUser(), await newUser()]
		const code = await service.createCode(db, owner, menu)

		expect(await service.findCode(db, stranger, code.id)).toBeNull()
		expect(
			await service.updateCode(db, stranger, code.id, { ...menu, name: "Mine" }),
		).toBe(false)
		expect(await service.deleteCode(db, stranger, code.id)).toBe(false)
		expect((await service.findCode(db, owner, code.id))?.name).toBe("Menu")
	})

	it("treats an id that is not a uuid as not found", async () => {
		expect(await service.findCode(db, await newUser(), "menu")).toBeNull()
	})

	it("removes the scans together with the code", async () => {
		const user = await newUser()
		const code = await service.createCode(db, user, menu)
		await scan(code.id, "2026-03-10T15:00:00Z", "a")
		expect(await service.deleteCode(db, user, code.id)).toBe(true)
		expect(await db.$count(schema.qrCodeClicks)).toBe(0)
	})
})

describe("analytics", () => {
	it("counts by the day in Brazil and compares with the period before", async () => {
		const user = await newUser()
		const code = await service.createCode(db, user, menu)
		await scan(code.id, "2026-03-10T15:00:00Z", "a", "iPhone")
		await scan(code.id, "2026-03-10T16:00:00Z", "a", "iPhone")
		await scan(code.id, "2026-03-10T01:30:00Z", "b", "Android")
		await scan(code.id, "2026-03-01T15:00:00Z", "c")

		const other = await service.createCode(db, await newUser(), menu)
		await scan(other.id, "2026-03-10T15:00:00Z", "z")

		const result = await service.readAnalytics(
			db,
			user,
			7,
			new Date("2026-03-10T18:00:00Z"),
		)

		expect(result).toMatchObject({ scans: 3, visitors: 2, change: 200 })
		expect(result.days).toHaveLength(7)
		expect(result.days.slice(-2)).toEqual([
			{ day: "2026-03-09", scans: 1 },
			{ day: "2026-03-10", scans: 2 },
		])
		expect(result.devices).toEqual([
			{ label: "iPhone e iPad", scans: 2 },
			{ label: "Android", scans: 1 },
		])
		expect(result.codes).toEqual([{ id: code.id, label: "Menu", scans: 3 }])
	})
})

describe("sample data", () => {
	it("moves old scans to today once, even with visitors arriving together", async () => {
		const user = await newUser()
		const code = await service.createCode(db, user, menu)
		await scan(code.id, "2026-03-01T15:00:00Z", "a")
		await scan(code.id, "2026-02-28T15:00:00Z", "b")
		const other = await service.createCode(db, await newUser(), menu)
		await scan(other.id, "2026-03-01T15:00:00Z", "z")
		const now = new Date("2026-03-20T18:00:00Z")

		const moved = await Promise.all([
			service.refreshSample(db, `${user}@example.com`, now),
			service.refreshSample(db, `${user}@example.com`, now),
		])

		expect(moved.sort()).toEqual([0, 19])
		const found = await service.findCode(db, user, code.id)
		expect(found?.analytics.lastClicked?.toISOString()).toBe("2026-03-20T15:00:00.000Z")
		const untouched = await db.query.qrCodeClicks.findFirst({
			where: (click, { eq }) => eq(click.qrCodeId, other.id),
		})
		expect(untouched?.clickedAt.toISOString()).toBe("2026-03-01T15:00:00.000Z")
	})
})

describe("redirect", () => {
	const pending: (() => Promise<void>)[] = []

	async function open(id: string) {
		vi.resetModules()
		vi.doMock("next/server", async (original) => ({
			...(await original<typeof import("next/server")>()),
			after: (task: () => Promise<void>) => pending.push(task),
		}))
		const { NextRequest } = await import("next/server")
		const { GET } = await import("@/app/r/[id]/route")
		const request = new NextRequest(`http://localhost:3000/r/${id}`, {
			headers: { "x-forwarded-for": "203.0.113.7", "user-agent": "iPhone" },
		})
		const response = await GET(request, { params: Promise.resolve({ id }) })
		await Promise.all(pending.splice(0).map((task) => task()))
		return response
	}

	it("follows the new destination and counts the scan without the address", async () => {
		const user = await newUser()
		const code = await service.createCode(db, user, menu)
		await service.updateCode(db, user, code.id, {
			...menu,
			url: "https://example.com/new",
		})

		const response = await open(code.id)

		expect(response.status).toBe(302)
		expect(response.headers.get("location")).toBe("https://example.com/new")
		const [row] = await db.select().from(schema.qrCodeClicks)
		expect(row.qrCodeId).toBe(code.id)
		expect(JSON.stringify(row)).not.toContain("203.0.113.7")
	})

	it("answers 404 for an unknown code and for a dangerous address saved before", async () => {
		const user = await newUser()
		const [old] = await db
			.insert(schema.qrCodes)
			.values({ userId: user, name: "Old", url: "javascript:alert(1)" })
			.returning()
		expect((await open("menu")).status).toBe(404)
		expect((await open(randomUUID())).status).toBe(404)
		expect((await open(old.id)).status).toBe(404)
	})

	it("shows the destination first in the public demo", async () => {
		const code = await service.createCode(db, await newUser(), menu)
		vi.stubEnv("DEMO_MODE", "true")
		const response = await open(code.id)
		vi.unstubAllEnvs()
		expect(response.status).toBe(200)
		expect(await response.text()).toContain("example.com")
		expect(await db.$count(schema.qrCodeClicks)).toBe(1)
	})
})

describe("demo account", () => {
	it("cannot be renamed by a visitor, but a normal account can", async () => {
		vi.resetModules()
		vi.stubEnv("DEMO_MODE", "true")
		const { auth } = await import("@/api/auth")

		async function rename(email: string) {
			const signedUp = await auth.api.signUpEmail({
				body: { email, password: "visitor-password", name: "Before" },
				asResponse: true,
			})
			const cookie = signedUp.headers
				.getSetCookie()
				.map((item) => item.split(";")[0])
				.join("; ")
			const response = await auth.handler(
				new Request("http://localhost:3000/api/auth/update-user", {
					method: "POST",
					headers: {
						cookie,
						origin: "http://localhost:3000",
						"content-type": "application/json",
					},
					body: JSON.stringify({ name: "After" }),
				}),
			)
			return response.status
		}

		expect(await rename("visitor@example.com")).toBe(403)
		expect(await rename("ana@example.com")).toBe(200)
		vi.unstubAllEnvs()
	})
})
