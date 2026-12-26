export const TIME_ZONE = "America/Sao_Paulo"
export const PERIODS = [7, 30, 90] as const
export type Period = (typeof PERIODS)[number]

export function isPeriod(value: unknown): value is Period {
	return PERIODS.includes(value as Period)
}

export function dayIn(date: Date, timeZone = TIME_ZONE): string {
	return new Intl.DateTimeFormat("en-CA", { timeZone, dateStyle: "short" }).format(date)
}

export function shiftDay(day: string, amount: number): string {
	const date = new Date(`${day}T00:00:00Z`)
	date.setUTCDate(date.getUTCDate() + amount)
	return date.toISOString().slice(0, 10)
}

// Days without a scan are missing from the query. Left out of the chart they
// would make a quiet week look like a busy one.
export function fillDays(
	rows: { day: string; scans: number }[],
	last: string,
	days: number,
) {
	const byDay = new Map(rows.map((row) => [row.day, row.scans]))
	return Array.from({ length: days }, (_, index) => {
		const day = shiftDay(last, index - days + 1)
		return { day, scans: byDay.get(day) ?? 0 }
	})
}

export function changePercent(current: number, previous: number): number | null {
	return previous === 0 ? null : Math.round(((current - previous) / previous) * 100)
}
