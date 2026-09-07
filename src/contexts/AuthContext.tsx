"use client"

import { useRouter } from "next/navigation"
import React, { createContext, useContext, useMemo } from "react"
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

// A sessão vem do Better Auth, e o resto do perfil (plano, contadores) sai da
// mesma linha de usuário, então não há segunda ida ao banco só para montar isto.
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const { data: session, isPending, refetch } = authClient.useSession()

  const value = useMemo<AuthContextType>(() => {
    const raw = session?.user as
      | { id: string; email: string; name?: string; image?: string | null; plan?: "free" | "pro" }
      | undefined

    const user: User | null = raw
      ? {
          uid: raw.id,
          email: raw.email,
          displayName: raw.name ?? "",
          photoURL: raw.image ?? "",
          plan: raw.plan ?? "free",
          qrCodesCreated: 0,
          qrCodesLimit: raw.plan === "pro" ? Number.POSITIVE_INFINITY : 5,
          createdAt: new Date(),
          updatedAt: new Date(),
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
