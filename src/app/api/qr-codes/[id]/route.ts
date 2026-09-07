import { eq } from "drizzle-orm"
import { type NextRequest, NextResponse } from "next/server"
import QRCode from "qrcode"
import { db } from "@/api/db"
import { qrCodes } from "@/api/db/schema"

// A imagem do código. NÃO conta clique: quem desenha isto é o painel do dono.
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params

  const [row] = await db
    .select({ url: qrCodes.url, isDynamic: qrCodes.isDynamic, colors: qrCodes.colors })
    .from(qrCodes)
    .where(eq(qrCodes.id, id))
    .limit(1)

  if (!row) {
    return new NextResponse("código não encontrado", { status: 404 })
  }

  // O dinâmico codifica o redirecionador, e é por isso que o destino pode mudar
  // depois de o código já estar impresso. O estático leva a URL final dentro.
  const target = row.isDynamic ? new URL(`/r/${id}`, process.env.BETTER_AUTH_URL).toString() : row.url

  const svg = await QRCode.toString(target, {
    type: "svg",
    width: 300,
    margin: 2,
    color: {
      dark: row.colors?.foreground ?? "#000000",
      light: row.colors?.background ?? "#FFFFFF",
    },
  })

  return new NextResponse(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=3600",
    },
  })
}
