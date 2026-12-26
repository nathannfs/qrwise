"use client"

import { ArrowLeft, Copy, Download } from "lucide-react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { useEffect, useState } from "react"
import { toast } from "sonner"

import { Stat } from "@/components/stat"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { LoadingSpinner } from "@/components/ui/loading"
import { getQRCodeById } from "@/lib/qr-codes"
import type { QRCode } from "@/types"

export default function QRCodePage() {
	const { id } = useParams<{ id: string }>()
	const [code, setCode] = useState<QRCode | null | undefined>(undefined)

	useEffect(() => {
		getQRCodeById(id)
			.then(setCode)
			.catch(() => setCode(null))
	}, [id])

	if (code === undefined) {
		return (
			<div className="flex min-h-[400px] items-center justify-center">
				<LoadingSpinner size="lg" />
			</div>
		)
	}

	const back = (
		<Link
			href="/dashboard"
			className="inline-flex items-center gap-2 text-gray-700 text-sm hover:text-blue-700"
		>
			<ArrowLeft className="h-4 w-4" />
			Meus códigos
		</Link>
	)

	if (!code) {
		return (
			<div className="space-y-4">
				{back}
				<p className="text-gray-700">Código não encontrado.</p>
			</div>
		)
	}

	const { totalClicks, uniqueClicks, lastClicked } = code.analytics

	async function copyLink() {
		await navigator.clipboard.writeText(`${window.location.origin}/r/${id}`)
		toast.success("Link do código copiado")
	}

	return (
		<div className="space-y-6">
			{back}
			<h1 className="break-words font-bold text-3xl text-gray-900">{code.name}</h1>
			<div className="grid gap-4 lg:grid-cols-2">
				<Card>
					<CardHeader>
						<CardTitle>Código para imprimir</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						{/* biome-ignore lint/performance/noImgElement: next/image does not optimize an SVG */}
						<img
							src={`/api/qr-codes/${code.id}`}
							alt={`QR code de ${code.name}`}
							className="h-64 w-64 rounded-lg border bg-white p-2"
						/>
						<p className="break-all text-gray-700 text-sm">Leva para {code.url}</p>
						<div className="flex flex-wrap gap-2">
							<Button asChild>
								<a href={`/api/qr-codes/${code.id}`} download={`${code.name}.svg`}>
									<Download className="h-4 w-4" />
									Baixar SVG
								</a>
							</Button>
							<Button variant="outline" onClick={copyLink}>
								<Copy className="h-4 w-4" />
								Copiar link
							</Button>
						</div>
					</CardContent>
				</Card>
				<div className="grid content-start gap-4 sm:grid-cols-2">
					<Stat title="Leituras" value={totalClicks.toLocaleString("pt-BR")} />
					<Stat title="Visitantes" value={uniqueClicks.toLocaleString("pt-BR")} />
					<Stat
						title="Última leitura"
						value={lastClicked?.toLocaleDateString("pt-BR") ?? "Nenhuma"}
					/>
					<Stat title="Criado em" value={code.createdAt.toLocaleDateString("pt-BR")} />
				</div>
			</div>
		</div>
	)
}
