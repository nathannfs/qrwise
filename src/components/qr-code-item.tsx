"use client"

import { Copy, Edit, Trash2 } from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import type { QRCode } from "@/types"

export function QRCodeItem({
	code,
	onEdit,
	onDelete,
}: {
	code: QRCode
	onEdit: () => void
	onDelete: () => void
}) {
	const { totalClicks, uniqueClicks, lastClicked } = code.analytics

	async function copyLink() {
		await navigator.clipboard.writeText(`${window.location.origin}/r/${code.id}`)
		toast.success("Link do código copiado")
	}

	return (
		<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
			<div className="flex min-w-0 items-center gap-4">
				{/* biome-ignore lint/performance/noImgElement: next/image does not optimize an SVG */}
				<img
					src={`/api/qr-codes/${code.id}`}
					alt={`QR code de ${code.name}`}
					className="h-16 w-16 shrink-0 rounded-lg border bg-white p-1"
					loading="lazy"
				/>
				<div className="min-w-0">
					<Link
						href={`/qr-codes/${code.id}`}
						className="font-semibold text-gray-900 text-lg hover:text-blue-700 hover:underline"
					>
						{code.name}
					</Link>
					<p className="truncate text-gray-600 text-sm" title={code.url}>
						{code.url}
					</p>
					<p className="mt-1 text-gray-600 text-sm">
						{totalClicks.toLocaleString("pt-BR")} leituras,{" "}
						{uniqueClicks.toLocaleString("pt-BR")} visitantes
						{lastClicked ? `, última em ${lastClicked.toLocaleDateString("pt-BR")}` : ""}
					</p>
				</div>
			</div>
			<div className="flex shrink-0 gap-2">
				<Button
					variant="outline"
					size="sm"
					onClick={copyLink}
					aria-label={`Copiar link de ${code.name}`}
				>
					<Copy className="h-4 w-4" />
				</Button>
				<Button
					variant="outline"
					size="sm"
					onClick={onEdit}
					aria-label={`Editar ${code.name}`}
				>
					<Edit className="h-4 w-4" />
				</Button>
				<Button
					variant="outline"
					size="sm"
					onClick={onDelete}
					aria-label={`Excluir ${code.name}`}
					className="text-red-700 hover:text-red-800"
				>
					<Trash2 className="h-4 w-4" />
				</Button>
			</div>
		</div>
	)
}
