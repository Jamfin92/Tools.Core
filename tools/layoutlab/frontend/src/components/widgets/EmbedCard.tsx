import { Globe } from "lucide-react"
import { Card } from "@/components/ui/card"
import type { WidgetComponentProps } from "@/lib/widget-props"

/**
 * Placeholder for an embedded internal site (the aggregate-portal use case).
 * The live iframe only renders in preview mode so editor drags stay smooth
 * and arbitrary URLs aren't loaded while arranging.
 */
export function EmbedCard({ props, preview }: WidgetComponentProps) {
  const url = (props.url as string) ?? "https://example.com"

  if (preview) {
    return (
      <Card className="h-full overflow-hidden p-0">
        <iframe src={url} title={url} className="h-full w-full border-0" />
      </Card>
    )
  }

  return (
    <Card className="flex h-full flex-col items-center justify-center gap-2 border-dashed bg-muted/50 p-0">
      <Globe className="size-6 text-muted-foreground" />
      <span className="max-w-full truncate px-4 font-mono text-xs text-muted-foreground">{url}</span>
      <span className="text-xs text-muted-foreground/70">renders in preview</span>
    </Card>
  )
}
