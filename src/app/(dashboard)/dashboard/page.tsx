"use client"

import { Plus } from "lucide-react"
import { useEffect, useState } from "react"
import { toast } from "sonner"

import { QRCodeForm } from "@/components/qr-code-form"
import { QRCodeItem } from "@/components/qr-code-item"
import { Stat } from "@/components/stat"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { LoadingSpinner } from "@/components/ui/loading"
import { useAuth } from "@/contexts/AuthContext"
import { PLANS } from "@/lib/plans"
import { createQRCode, deleteQRCode, getQRCodes, updateQRCode } from "@/lib/qr-codes"
import type { QRInput } from "@/lib/qr-input"
import type { QRCode } from "@/types"

const TRY_AGAIN = "Não deu certo agora. Tente de novo."

export default function DashboardPage() {
	const { user } = useAuth()
	const [codes, setCodes] = useState<QRCode[] | null>(null)
	const [failed, setFailed] = useState(false)
	const [creating, setCreating] = useState(false)
	const [editing, setEditing] = useState<string | null>(null)
	const [saving, setSaving] = useState(false)

	useEffect(() => {
		getQRCodes()
			.then(setCodes)
			.catch(() => setFailed(true))
	}, [])

	async function run(
		task: () => Promise<{ ok: boolean; message?: string }>,
		done: string,
	) {
		setSaving(true)
		try {
			const result = await task()
			if (result.ok) toast.success(done)
			else toast.error(result.message ?? TRY_AGAIN)
		} catch {
			toast.error(TRY_AGAIN)
		} finally {
			setSaving(false)
		}
	}

	const create = (input: QRInput) =>
		run(async () => {
			const result = await createQRCode(input)
			if (result.ok) {
				setCodes((current) => [result.data, ...(current ?? [])])
				setCreating(false)
			}
			return result
		}, "Código criado")

	const update = (id: string, input: QRInput) =>
		run(async () => {
			const result = await updateQRCode(id, input)
			if (result.ok) {
				setCodes(
					(current) =>
						current?.map((code) =>
							code.id === id ? { ...code, ...result.data } : code,
						) ?? null,
				)
				setEditing(null)
			}
			return result
		}, "Código atualizado")

	function remove(code: QRCode) {
		if (!window.confirm(`Excluir "${code.name}"? O código impresso para de funcionar.`))
			return
		run(async () => {
			const result = await deleteQRCode(code.id)
			if (result.ok)
				setCodes((current) => current?.filter((item) => item.id !== code.id) ?? null)
			return result
		}, "Código excluído")
	}

	if (failed) return <p className="text-gray-700">{TRY_AGAIN}</p>
	if (!codes || !user) {
		return (
			<div className="flex min-h-[400px] items-center justify-center">
				<LoadingSpinner size="lg" />
			</div>
		)
	}

	const limit = PLANS[user.plan].codeLimit
	const full = codes.length >= limit
	const sum = (key: "totalClicks" | "uniqueClicks") =>
		codes.reduce((total, code) => total + code.analytics[key], 0).toLocaleString("pt-BR")

	return (
		<div className="space-y-6">
			<div className="flex flex-wrap items-center justify-between gap-4">
				<h1 className="font-bold text-3xl text-gray-900">Meus códigos</h1>
				<Button onClick={() => setCreating(true)} disabled={full || creating}>
					<Plus className="h-4 w-4" />
					Criar código
				</Button>
			</div>

			{full ? (
				<p className="rounded-lg border border-orange-200 bg-orange-50 p-4 text-orange-900 text-sm">
					O plano {PLANS[user.plan].name} permite {limit} códigos e você já usou todos.
				</p>
			) : null}

			<div className="grid gap-4 sm:grid-cols-3">
				<Stat title="Códigos" value={`${codes.length} de ${limit}`} />
				<Stat title="Leituras" value={sum("totalClicks")} note="desde o começo" />
				<Stat title="Visitantes" value={sum("uniqueClicks")} note="contados por código" />
			</div>

			{creating ? (
				<Card>
					<CardHeader>
						<CardTitle>Novo código</CardTitle>
					</CardHeader>
					<CardContent>
						<QRCodeForm
							submitLabel="Criar código"
							saving={saving}
							onSubmit={create}
							onCancel={() => setCreating(false)}
						/>
					</CardContent>
				</Card>
			) : null}

			{codes.length === 0 ? (
				<p className="rounded-lg border border-dashed p-10 text-center text-gray-600">
					Nenhum código ainda. Crie o primeiro para começar a contar leituras.
				</p>
			) : (
				<div className="grid gap-4">
					{codes.map((code) => (
						<Card key={code.id}>
							<CardContent>
								{editing === code.id ? (
									<QRCodeForm
										initial={{ name: code.name, url: code.url }}
										submitLabel="Salvar"
										saving={saving}
										onSubmit={(input) => update(code.id, input)}
										onCancel={() => setEditing(null)}
									/>
								) : (
									<QRCodeItem
										code={code}
										onEdit={() => setEditing(code.id)}
										onDelete={() => remove(code)}
									/>
								)}
							</CardContent>
						</Card>
					))}
				</div>
			)}
		</div>
	)
}
