import type { WidgetComponentProps } from "@/lib/widget-props"

export function TextBlock({ props }: WidgetComponentProps) {
  const heading = (props.heading as string) ?? "Section heading"
  const body =
    (props.body as string) ??
    "Explanatory copy goes here. Use text blocks for instructions, announcements, or contextual help between portal widgets."

  return (
    <div className="h-full overflow-auto rounded-xl border bg-card px-4 py-3">
      <h2 className="mb-1 text-sm font-semibold">{heading}</h2>
      <p className="text-sm leading-relaxed text-muted-foreground">{body}</p>
    </div>
  )
}
