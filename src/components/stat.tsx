import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function Stat({
	title,
	value,
	note,
}: {
	title: string
	value: string
	note?: string
}) {
	return (
		<Card>
			<CardHeader className="pb-2">
				<CardTitle className="font-medium text-gray-600 text-sm">{title}</CardTitle>
			</CardHeader>
			<CardContent>
				<p className="font-bold text-2xl text-gray-900">{value}</p>
				{note ? <p className="text-gray-600 text-sm">{note}</p> : null}
			</CardContent>
		</Card>
	)
}
