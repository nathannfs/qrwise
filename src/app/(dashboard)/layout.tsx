"use client"

import type { ReactNode } from "react"
import { BarChart3, LogOut, QrCode, Settings } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { LoadingOverlay } from "@/components/ui/loading"
import { useAuth } from "@/contexts/AuthContext"
import { cn } from "@/lib/utils"

const LINKS = [
	{ href: "/dashboard", label: "Códigos", icon: QrCode },
	{ href: "/dashboard/analytics", label: "Leituras", icon: BarChart3 },
	{ href: "/dashboard/settings", label: "Configurações", icon: Settings },
]

export default function DashboardLayout({ children }: { children: ReactNode }) {
	const { user, logout } = useAuth()
	const pathname = usePathname()

	if (!user) return <LoadingOverlay text="Carregando..." />

	return (
		<div className="min-h-screen bg-gray-50 md:grid md:grid-cols-[14rem_1fr] md:grid-rows-[auto_1fr]">
			<header className="flex items-center justify-between border-b bg-white px-4 py-3 md:col-span-2 md:px-6">
				<Link
					href="/dashboard"
					className="flex items-center gap-2 font-bold text-gray-900 text-xl"
				>
					<QrCode className="h-7 w-7 text-blue-700" />
					QRWise
				</Link>
				<div className="flex items-center gap-2 text-gray-700 text-sm">
					<span className="max-w-32 truncate">{user.displayName}</span>
					<Button
						variant="ghost"
						size="sm"
						aria-label="Sair"
						onClick={() => logout().catch(() => toast.error("Não deu para sair agora."))}
					>
						<LogOut className="h-4 w-4" />
					</Button>
				</div>
			</header>
			<nav
				aria-label="Principal"
				className="flex gap-1 border-b bg-white p-2 md:flex-col md:border-r md:border-b-0 md:p-4"
			>
				{LINKS.map(({ href, label, icon: Icon }) => {
					const active =
						href === pathname ||
						(href === "/dashboard" && pathname.startsWith("/qr-codes"))
					return (
						<Link
							key={href}
							href={href}
							aria-current={active ? "page" : undefined}
							className={cn(
								"flex flex-1 items-center justify-center gap-2 rounded-md px-2 py-2 font-medium text-gray-700 text-sm hover:bg-gray-100 md:flex-none md:justify-start md:px-3",
								active && "bg-blue-50 text-blue-800",
							)}
						>
							<Icon className="hidden h-4 w-4 sm:block" />
							{label}
						</Link>
					)
				})}
			</nav>
			<main className="min-w-0 p-4 md:p-6">{children}</main>
		</div>
	)
}
