"use client"

import { useEffect, useState } from "react"

import { Stat } from "@/components/stat"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { LoadingSpinner } from "@/components/ui/loading"
import { PERIODS, type Period } from "@/lib/periods"
import { getAnalytics } from "@/lib/qr-codes"
import type { Analytics, Ranked } from "@/types"

const number = (value: number) => value.toLocaleString("pt-BR")
const shortDay = (day: string) => day.split("-").reverse().slice(0, 2).join("/")

function countryName(code: string) {
	if (!code) return "Não informado"
	return new Intl.DisplayNames("pt-BR", { type: "region" }).of(code) ?? code
}

function DailyChart({ days }: { days: Analytics["days"] }) {
	const top = Math.max(1, ...days.map((day) => day.scans))
	const best = days.reduce((a, b) => (b.scans > a.scans ? b : a))
	return (
		<figure>
			<div
				role="img"
				aria-label={`Leituras por dia. O maior dia foi ${shortDay(best.day)}, com ${number(best.scans)}.`}
				className="flex h-48 items-end gap-px sm:gap-1"
			>
				{days.map((day) => (
					<div
						key={day.day}
						title={`${shortDay(day.day)}: ${number(day.scans)}`}
						className="min-h-px flex-1 rounded-t bg-blue-600"
						style={{ height: `${(day.scans / top) * 100}%` }}
					/>
				))}
			</div>
			<figcaption className="mt-2 flex justify-between text-gray-600 text-sm">
				<span>{shortDay(days[0].day)}</span>
				<span>
					maior dia: {shortDay(best.day)}, {number(best.scans)}
				</span>
				<span>{shortDay(days[days.length - 1].day)}</span>
			</figcaption>
		</figure>
	)
}

function Ranking({ title, rows }: { title: string; rows: Ranked[] }) {
	const top = Math.max(1, ...rows.map((row) => row.scans))
	return (
		<Card>
			<CardHeader>
				<CardTitle>{title}</CardTitle>
			</CardHeader>
			<CardContent>
				<ul className="space-y-3">
					{rows.map((row) => (
						<li key={row.label}>
							<div className="flex justify-between gap-4 text-sm">
								<span className="truncate text-gray-900">{row.label}</span>
								<span className="text-gray-600">{number(row.scans)}</span>
							</div>
							<div className="mt-1 h-2 rounded bg-gray-100">
								<div
									className="h-2 rounded bg-blue-600"
									style={{ width: `${(row.scans / top) * 100}%` }}
								/>
							</div>
						</li>
					))}
				</ul>
			</CardContent>
		</Card>
	)
}

export default function AnalyticsPage() {
	const [period, setPeriod] = useState<Period>(30)
	const [data, setData] = useState<Analytics | null>(null)
	const [failed, setFailed] = useState(false)

	useEffect(() => {
		let current = true
		setFailed(false)
		getAnalytics(period)
			.then((result) => current && setData(result))
			.catch(() => current && setFailed(true))
		return () => {
			current = false
		}
	}, [period])

	return (
		<div className="space-y-6">
			<div className="flex flex-wrap items-center justify-between gap-4">
				<h1 className="font-bold text-3xl text-gray-900">Leituras</h1>
				<div className="flex gap-2">
					{PERIODS.map((days) => (
						<Button
							key={days}
							size="sm"
							variant={days === period ? "default" : "outline"}
							aria-pressed={days === period}
							onClick={() => setPeriod(days)}
						>
							{days} dias
						</Button>
					))}
				</div>
			</div>

			{failed ? (
				<p className="text-gray-700">Não deu para carregar agora. Tente de novo.</p>
			) : null}
			{!data && !failed ? (
				<div className="flex min-h-[300px] items-center justify-center">
					<LoadingSpinner size="lg" />
				</div>
			) : null}
			{data ? (
				<>
					<div className="grid gap-4 sm:grid-cols-3">
						<Stat title="Leituras" value={number(data.scans)} />
						<Stat
							title="Visitantes"
							value={number(data.visitors)}
							note="contados por código"
						/>
						<Stat
							title="Comparado ao período anterior"
							value={
								data.change === null
									? "Sem comparação"
									: `${data.change > 0 ? "+" : ""}${data.change}%`
							}
							note={data.change === null ? "não houve leitura antes" : undefined}
						/>
					</div>
					<Card>
						<CardHeader>
							<CardTitle>Leituras por dia</CardTitle>
						</CardHeader>
						<CardContent>
							<DailyChart days={data.days} />
						</CardContent>
					</Card>
					{data.scans > 0 ? (
						<div className="grid gap-4 lg:grid-cols-3">
							<Ranking title="Códigos" rows={data.codes} />
							<Ranking title="Aparelhos" rows={data.devices} />
							<Ranking
								title="Países"
								rows={data.countries.map((row) => ({
									...row,
									label: countryName(row.label),
								}))}
							/>
						</div>
					) : null}
				</>
			) : null}
		</div>
	)
}
