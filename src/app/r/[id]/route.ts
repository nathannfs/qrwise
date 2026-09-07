import { createHash } from "node:crypto"
import { eq } from "drizzle-orm"
import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/api/db"
import { qrCodeClicks, qrCodes } from "@/api/db/schema"

// Para onde o QR dinâmico aponta. É AQUI que o clique conta, e em lugar nenhum
// mais: a rota antiga contava um clique cada vez que a IMAGEM do código era
// desenhada, então o painel do dono inflava a própria estatística.
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params

  const [row] = await db
    .select({ url: qrCodes.url })
    .from(qrCodes)
    .where(eq(qrCodes.id, id))
    .limit(1)

  if (!row) {
    return new NextResponse("código não encontrado", { status: 404 })
  }

  // Hash do IP com o agente, e não o IP: dá para contar visitante único sem
  // guardar quem é.
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "desconhecido"
  const userAgent = request.headers.get("user-agent") ?? ""
  const visitorHash = createHash("sha256").update(`${ip}|${userAgent}`).digest("hex")

  // O clique não pode segurar o redirecionamento: quem escaneou está parado na
  // frente do celular esperando a página abrir.
  void db
    .insert(qrCodeClicks)
    .values({
      qrCodeId: id,
      visitorHash,
      userAgent: userAgent.slice(0, 500),
      country: request.headers.get("x-vercel-ip-country"),
    })
    .catch((err) => console.error("[r] falhou ao gravar o clique:", err))

  return NextResponse.redirect(row.url, 302)
}
