import { BarChart3, EyeOff, QrCode, Repeat } from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"

const FEATURES = [
	{
		icon: Repeat,
		title: "Troque o destino depois de imprimir",
		text: "O cardápio mudou de endereço? Edite o link e o código da mesa continua o mesmo.",
	},
	{
		icon: BarChart3,
		title: "Veja quantas pessoas leram",
		text: "Leituras por dia, por aparelho e por país, comparadas com o período anterior.",
	},
	{
		icon: EyeOff,
		title: "Sem guardar quem leu",
		text: "O endereço de internet do visitante não é gravado, só uma marca que não dá para desfazer.",
	},
]

export default function HomePage() {
	return (
		<div className="flex min-h-screen flex-col bg-gray-50">
			<header className="border-b bg-white">
				<div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
					<span className="flex items-center gap-2 font-bold text-gray-900 text-xl">
						<QrCode className="h-7 w-7 text-blue-700" />
						QRWise
					</span>
					<Button asChild variant="ghost">
						<Link href="/login">Entrar</Link>
					</Button>
				</div>
			</header>
			<main className="mx-auto w-full max-w-5xl flex-1 px-4 py-16 sm:py-24">
				<h1 className="max-w-2xl font-bold text-4xl text-gray-900 sm:text-5xl">
					Imprima o QR code uma vez. Mude o destino quando quiser.
				</h1>
				<p className="mt-6 max-w-xl text-gray-700 text-lg">
					Para cardápio, vitrine, folheto e cartão de visita. Você troca o link sem
					reimprimir nada e acompanha as leituras.
				</p>
				<div className="mt-8 flex flex-wrap gap-3">
					<Button asChild size="lg">
						<Link href="/login">Ver a demonstração</Link>
					</Button>
					<Button asChild size="lg" variant="outline">
						<Link href="/register">Criar conta</Link>
					</Button>
				</div>
				<ul className="mt-20 grid gap-10 sm:grid-cols-3">
					{FEATURES.map(({ icon: Icon, title, text }) => (
						<li key={title}>
							<Icon className="h-6 w-6 text-blue-700" />
							<h2 className="mt-3 font-semibold text-gray-900 text-lg">{title}</h2>
							<p className="mt-2 text-gray-700">{text}</p>
						</li>
					))}
				</ul>
			</main>
			<footer className="border-t bg-white px-4 py-6 text-center text-gray-600 text-sm">
				Projeto de demonstração de{" "}
				<a href="https://www.nathannfs.com" className="underline">
					Nathan Ferreira Santos
				</a>
			</footer>
		</div>
	)
}
