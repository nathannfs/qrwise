import type { PlanId } from "@/lib/plans"

export interface User {
	uid: string
	email: string
	displayName: string
	plan: PlanId
}

export interface QRCode {
	id: string
	name: string
	url: string
	isDynamic: boolean
	analytics: {
		totalClicks: number
		uniqueClicks: number
		lastClicked?: Date
	}
	createdAt: Date
	updatedAt: Date
}

export interface Ranked {
	label: string
	scans: number
}

export interface Analytics {
	scans: number
	visitors: number
	change: number | null
	days: { day: string; scans: number }[]
	devices: Ranked[]
	countries: Ranked[]
	codes: (Ranked & { id: string })[]
}
