export type PlanId = "free" | "pro"

export const PLANS: Record<PlanId, { name: string; codeLimit: number }> = {
	free: { name: "Gratuito", codeLimit: 5 },
	pro: { name: "Pro", codeLimit: 100 },
}
