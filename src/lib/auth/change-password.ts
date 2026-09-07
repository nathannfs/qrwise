"use client"

import { authClient } from "@/lib/auth-client"

export async function changePassword(current: string, next: string): Promise<void> {
  const { error } = await authClient.changePassword({
    currentPassword: current,
    newPassword: next,
    // Derruba as outras sessões: trocar a senha por suspeita de acesso indevido
    // não adianta se a sessão de quem entrou continuar valendo.
    revokeOtherSessions: true,
  })
  if (error) throw new Error(error.message ?? "não foi possível trocar a senha")
}
