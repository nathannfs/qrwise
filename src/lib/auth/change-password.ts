"use client"

import { authClient } from "@/lib/auth-client"

export async function changePassword(current: string, next: string): Promise<void> {
	const { error } = await authClient.changePassword({
		currentPassword: current,
		newPassword: next,
		// Changing the password over a suspicion is useless if the other person
		// stays signed in.
		revokeOtherSessions: true,
	})
	if (error) throw new Error(error.message ?? "não foi possível trocar a senha")
}
