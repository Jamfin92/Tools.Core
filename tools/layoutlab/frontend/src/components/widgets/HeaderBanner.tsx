import type { WidgetComponentProps } from "@/lib/widget-props"

export function HeaderBanner({ props }: WidgetComponentProps) {
  const title = (props.title as string) ?? "Operations Portal"
  const breadcrumb = (props.breadcrumb as string) ?? "Home / Dashboard"

  return (
    <div className="flex h-full flex-col justify-center rounded-xl border bg-primary px-6 text-primary-foreground">
      <span className="text-xs opacity-80">{breadcrumb}</span>
      <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
    </div>
  )
}
