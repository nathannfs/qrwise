import { describe, expect, it } from "vitest"

import { changePercent, dayIn, fillDays, shiftDay } from "@/lib/periods"
import { isCodeId, qrInputSchema } from "@/lib/qr-input"
import { demoNoticePage, visitorHash } from "@/lib/scan"

describe("destination address", () => {
	it.each([
		"javascript:alert(1)",
		"data:text/html,<script>1</script>",
		"file:///etc/passwd",
		"example.com",
		"https://localhost",
		"",
	])("refuses %s", (url) => {
		expect(qrInputSchema.safeParse({ name: "Menu", url }).success).toBe(false)
	})

	it("keeps only the name and the address", () => {
		const parsed = qrInputSchema.parse({
			name: "  Menu ",
			url: "https://example.com/menu",
			userId: "someone-else",
			isDynamic: false,
		})
		expect(parsed).toEqual({ name: "Menu", url: "https://example.com/menu" })
	})

	it("tells a code id from any other text", () => {
		expect(isCodeId("9b2f8f0e-54b1-4c2b-9a57-0a4a3b7e8c11")).toBe(true)
		expect(isCodeId("menu")).toBe(false)
	})
})

describe("visitor hash", () => {
	const scan = { secret: "a", codeId: "1", ip: "203.0.113.7", userAgent: "phone" }

	it("recognizes the same visitor on the same code", () => {
		expect(visitorHash(scan)).toBe(visitorHash({ ...scan }))
	})

	it("does not follow a visitor to another code, nor work without the key", () => {
		expect(visitorHash({ ...scan, codeId: "2" })).not.toBe(visitorHash(scan))
		expect(visitorHash({ ...scan, secret: "b" })).not.toBe(visitorHash(scan))
	})
})

describe("demo notice", () => {
	it("escapes the destination", () => {
		const page = demoNoticePage(`https://example.com/?q="><img src=x onerror=alert(1)>`)
		expect(page).not.toContain("<img")
		expect(page).toContain("example.com")
	})
})

describe("periods", () => {
	it("uses the day in Brazil, not in London", () => {
		expect(dayIn(new Date("2026-03-10T01:30:00Z"))).toBe("2026-03-09")
	})

	it("crosses the end of a month", () => {
		expect(shiftDay("2026-03-01", -1)).toBe("2026-02-28")
	})

	it("shows the days without a scan as zero", () => {
		expect(fillDays([{ day: "2026-03-09", scans: 4 }], "2026-03-10", 3)).toEqual([
			{ day: "2026-03-08", scans: 0 },
			{ day: "2026-03-09", scans: 4 },
			{ day: "2026-03-10", scans: 0 },
		])
	})

	it("has no percentage when there is nothing to compare with", () => {
		expect(changePercent(10, 0)).toBeNull()
		expect(changePercent(15, 10)).toBe(50)
	})
})
