import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { WidgetComponentProps } from "@/lib/widget-props"

// CSS-only chart silhouette: keeps v0.1 free of a charting dependency
// while still reading as "a chart goes here" in mockups.
const BARS = [35, 55, 40, 70, 62, 85, 58, 92, 76, 66, 88, 95]

export function ChartPlaceholder({ props }: WidgetComponentProps) {
  const title = (props.title as string) ?? "Volume by Month"

  return (
    <Card className="flex h-full flex-col gap-2 py-4">
      <CardHeader className="px-4">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
      </CardHeader>
      <CardContent className="flex min-h-0 flex-1 items-end gap-1.5 px-4 pb-2">
        {BARS.map((height, i) => (
          <div
            key={i}
            className="flex-1 rounded-t-sm bg-primary/70"
            style={{ height: `${height}%` }}
          />
        ))}
      </CardContent>
    </Card>
  )
}
