import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { WidgetComponentProps } from "@/lib/widget-props"

export function StatCard({ props }: WidgetComponentProps) {
  const title = (props.title as string) ?? "Open Requests"
  const value = (props.value as string) ?? "1,284"
  const delta = (props.delta as string) ?? "+12.4%"

  return (
    <Card className="h-full gap-2 py-4">
      <CardHeader className="px-4">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
      </CardHeader>
      <CardContent className="flex items-baseline gap-2 px-4">
        <span className="text-3xl font-semibold tracking-tight">{value}</span>
        <Badge variant="secondary">{delta}</Badge>
      </CardContent>
    </Card>
  )
}
