"use client"

import { useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { entrarComoVisitante } from "@/lib/auth/demo-action"

export function DemoSignIn() {
  const [pendente, iniciar] = useTransition()
  const [erro, setErro] = useState<string | null>(null)

  return (
    <div className="mb-6 rounded-lg border border-gray-200 bg-gray-50 p-4">
      <p className="font-medium text-gray-900 text-sm">Conta de demonstração</p>
      <p className="mt-1 text-gray-600 text-sm">
        Entre sem cadastro e veja cinco códigos com histórico de leitura de verdade.
      </p>
      {erro ? <p className="mt-2 text-red-600 text-sm">{erro}</p> : null}
      <Button
        type="button"
        variant="outline"
        className="mt-3 w-full"
        disabled={pendente}
        onClick={() => {
          setErro(null)
          iniciar(async () => {
            try {
              await entrarComoVisitante()
              // Navegação dura de propósito: o store da sessão no cliente não
              // enxerga o cookie que a server action acabou de gravar.
              window.location.href = "/dashboard"
            } catch {
              setErro("Não deu para entrar agora. Tente de novo.")
            }
          })
        }}
      >
        {pendente ? "Entrando..." : "Entrar como visitante"}
      </Button>
    </div>
  )
}
