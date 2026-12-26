"use client"

import { type FormEvent, useEffect, useState } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/contexts/AuthContext"
import { changePassword } from "@/lib/auth/change-password"
import { PLANS, type PlanId } from "@/lib/plans"
import { getPlanUsage } from "@/lib/qr-codes"

const messageOf = (error: unknown) =>
	error instanceof Error ? error.message : "Não deu certo agora. Tente de novo."

function ProfileForm({ name, email }: { name: string; email: string }) {
	const { updateUser } = useAuth()
	const [value, setValue] = useState(name)
	const [saving, setSaving] = useState(false)

	async function submit(event: FormEvent) {
		event.preventDefault()
		setSaving(true)
		try {
			await updateUser({ displayName: value })
			toast.success("Nome salvo")
		} catch (error) {
			toast.error(messageOf(error))
		} finally {
			setSaving(false)
		}
	}

	return (
		<form onSubmit={submit} className="space-y-4">
			<div className="space-y-2">
				<Label htmlFor="name">Nome</Label>
				<Input
					id="name"
					value={value}
					onChange={(event) => setValue(event.target.value)}
					required
				/>
			</div>
			<div className="space-y-2">
				<Label htmlFor="email">E-mail</Label>
				<Input id="email" type="email" value={email} readOnly disabled />
			</div>
			<Button type="submit" disabled={saving}>
				{saving ? "Salvando..." : "Salvar nome"}
			</Button>
		</form>
	)
}

function PasswordForm() {
	const [current, setCurrent] = useState("")
	const [next, setNext] = useState("")
	const [saving, setSaving] = useState(false)

	async function submit(event: FormEvent) {
		event.preventDefault()
		setSaving(true)
		try {
			await changePassword(current, next)
			setCurrent("")
			setNext("")
			toast.success("Senha trocada. Os outros aparelhos foram desconectados.")
		} catch (error) {
			toast.error(messageOf(error))
		} finally {
			setSaving(false)
		}
	}

	return (
		<form onSubmit={submit} className="space-y-4">
			<div className="space-y-2">
				<Label htmlFor="current-password">Senha atual</Label>
				<Input
					id="current-password"
					type="password"
					autoComplete="current-password"
					value={current}
					onChange={(event) => setCurrent(event.target.value)}
					required
				/>
			</div>
			<div className="space-y-2">
				<Label htmlFor="new-password">Senha nova</Label>
				<Input
					id="new-password"
					type="password"
					autoComplete="new-password"
					minLength={8}
					value={next}
					onChange={(event) => setNext(event.target.value)}
					required
				/>
			</div>
			<Button type="submit" disabled={saving}>
				{saving ? "Trocando..." : "Trocar senha"}
			</Button>
		</form>
	)
}

export default function SettingsPage() {
	const { user } = useAuth()
	const [usage, setUsage] = useState<{
		plan: PlanId
		used: number
		limit: number
	} | null>(null)

	useEffect(() => {
		getPlanUsage()
			.then(setUsage)
			.catch(() => setUsage(null))
	}, [])

	if (!user) return null

	return (
		<div className="space-y-6">
			<h1 className="font-bold text-3xl text-gray-900">Configurações</h1>
			<div className="grid gap-4 lg:grid-cols-2">
				<Card>
					<CardHeader>
						<CardTitle>Perfil</CardTitle>
					</CardHeader>
					<CardContent>
						<ProfileForm key={user.uid} name={user.displayName} email={user.email} />
					</CardContent>
				</Card>
				<Card>
					<CardHeader>
						<CardTitle>Senha</CardTitle>
					</CardHeader>
					<CardContent>
						<PasswordForm />
					</CardContent>
				</Card>
				<Card>
					<CardHeader>
						<CardTitle>Plano</CardTitle>
					</CardHeader>
					<CardContent className="text-gray-700">
						{usage
							? `${PLANS[usage.plan].name}: ${usage.used} de ${usage.limit} códigos usados.`
							: "Carregando..."}
					</CardContent>
				</Card>
			</div>
		</div>
	)
}
