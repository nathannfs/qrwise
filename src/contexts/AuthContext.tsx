"use client"

import { useRouter } from "next/navigation"
import { type ReactNode, createContext, useContext, useMemo } from "react"

import { authClient } from "@/lib/auth-client"
import type { User } from "@/types"

interface AuthContextType {
	user: User | null
	loading: boolean
	signIn: (email: string, password: string) => Promise<void>
	signUp: (email: string, password: string, displayName: string) => Promise<void>
	logout: () => Promise<void>
	updateUser: (data: { displayName?: string }) => Promise<void>
	refresh: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// The plan comes in the same row as the session user, so the profile costs no
// extra trip to the database.
export function AuthProvider({ children }: { children: ReactNode }) {
	const router = useRouter()
	const { data: session, isPending, refetch } = authClient.useSession()

	const value = useMemo<AuthContextType>(() => {
		const raw = session?.user as
			| { id: string; email: string; name?: string; plan?: "free" | "pro" }
			| undefined

		const user: User | null = raw
			? {
					uid: raw.id,
					email: raw.email,
					displayName: raw.name ?? "",
					plan: raw.plan ?? "free",
				}
			: null

		return {
			user,
			loading: isPending,
			async signIn(email, password) {
				const { error } = await authClient.signIn.email({ email, password })
				if (error) throw new Error(error.message ?? "não foi possível entrar")
				router.push("/dashboard")
				router.refresh()
			},
			async signUp(email, password, displayName) {
				const { error } = await authClient.signUp.email({
					email,
					password,
					name: displayName,
				})
				if (error) throw new Error(error.message ?? "não foi possível criar a conta")
				router.push("/dashboard")
				router.refresh()
			},
			async logout() {
				await authClient.signOut()
				router.push("/login")
				router.refresh()
			},
			async updateUser(data) {
				const { error } = await authClient.updateUser({ name: data.displayName })
				if (error) throw new Error(error.message ?? "não foi possível salvar")
				refetch()
			},
			refresh: () => {
				refetch()
			},
		}
	}, [session, isPending, refetch, router])

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
	const context = useContext(AuthContext)
	if (!context) throw new Error("useAuth precisa estar dentro de AuthProvider")
	return context
}
