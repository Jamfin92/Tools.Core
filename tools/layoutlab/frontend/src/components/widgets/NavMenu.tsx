import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import type { WidgetComponentProps } from "@/lib/widget-props"

const LINKS = ["Dashboard", "Requests", "Documents", "Reports", "Administration"]

export function NavMenu({ props }: WidgetComponentProps) {
  const title = (props.title as string) ?? "Navigation"

  return (
    <Card className="flex h-full flex-col gap-2 overflow-hidden py-4">
      <CardHeader className="px-4">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
      </CardHeader>
      <CardContent className="min-h-0 flex-1 overflow-auto px-2">
        <nav className="flex flex-col gap-0.5">
          {LINKS.map((link, i) => (
            <span
              key={link}
              className={cn(
                "cursor-default rounded-md px-3 py-1.5 text-sm",
                i === 0 ? "bg-accent font-medium text-accent-foreground" : "text-muted-foreground",
              )}
            >
              {link}
            </span>
          ))}
        </nav>
      </CardContent>
    </Card>
  )
}
