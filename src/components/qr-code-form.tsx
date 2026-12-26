"use client"

import { useId, useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { QRInput } from "@/lib/qr-input"

export function QRCodeForm({
	initial = { name: "", url: "" },
	submitLabel,
	saving,
	onSubmit,
	onCancel,
}: {
	initial?: QRInput
	submitLabel: string
	saving: boolean
	onSubmit: (input: QRInput) => void
	onCancel: () => void
}) {
	const [input, setInput] = useState(initial)
	const id = useId()

	return (
		<form
			className="space-y-4"
			onSubmit={(event) => {
				event.preventDefault()
				onSubmit(input)
			}}
		>
			<div className="space-y-2">
				<Label htmlFor={`${id}-name`}>Nome do código</Label>
				<Input
					id={`${id}-name`}
					placeholder="Ex: Cardápio da mesa"
					maxLength={80}
					value={input.name}
					onChange={(event) => setInput({ ...input, name: event.target.value })}
					required
					disabled={saving}
				/>
			</div>
			<div className="space-y-2">
				<Label htmlFor={`${id}-url`}>Endereço de destino</Label>
				<Input
					id={`${id}-url`}
					type="url"
					placeholder="https://exemplo.com.br"
					value={input.url}
					onChange={(event) => setInput({ ...input, url: event.target.value })}
					required
					disabled={saving}
				/>
			</div>
			<div className="flex gap-2">
				<Button type="submit" disabled={saving}>
					{saving ? "Salvando..." : submitLabel}
				</Button>
				<Button type="button" variant="outline" onClick={onCancel} disabled={saving}>
					Cancelar
				</Button>
			</div>
		</form>
	)
}
