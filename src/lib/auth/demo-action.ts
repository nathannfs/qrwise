"use server"

import { headers } from "next/headers"
import { auth } from "@/api/auth"
import { env } from "@/api/env"

/**
 * Entra sem cadastro, numa conta compartilhada.
 *
 * A senha nunca chega ao navegador: ela vive no ambiente e é gasta aqui, no
 * servidor. Quem quiser ver o cadastro de verdade ainda pode criar a própria
 * conta pela tela de registro.
 *
 * Não redireciona daqui: `redirect()` numa server action é navegação suave, e a
 * sessão do Better Auth vive num store do cliente que ela não atualiza. Quem
 * chama faz a navegação dura.
 */
export async function entrarComoVisitante() {
  if (!env.DEMO_MODE) throw new Error("entrada de visitante desligada")

  await auth.api.signInEmail({
    body: { email: env.DEMO_EMAIL, password: env.DEMO_PASSWORD },
    headers: await headers(),
  })
}
