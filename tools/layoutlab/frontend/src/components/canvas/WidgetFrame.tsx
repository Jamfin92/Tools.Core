import { GripVertical, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useEditorStore } from "@/lib/store"
import type { WidgetInstance } from "@/lib/types"
import { WIDGET_REGISTRY } from "@/lib/widget-registry"

export function WidgetFrame({ widget }: { widget: WidgetInstance }) {
  const previewMode = useEditorStore((s) => s.previewMode)
  const removeWidget = useEditorStore((s) => s.removeWidget)
  const def = WIDGET_REGISTRY[widget.type]
  const Component = def.component

  return (
    <div className="group relative h-full">
      <Component props={widget.props} preview={previewMode} />
      {!previewMode && (
        <div className="absolute right-1 top-1 z-10 flex items-center gap-0.5 rounded-md border bg-background/95 opacity-0 shadow-sm transition-opacity group-hover:opacity-100">
          <span
            className="widget-drag-handle flex size-6 cursor-grab items-center justify-center text-muted-foreground active:cursor-grabbing"
            title={`Drag ${def.label}`}
          >
            <GripVertical className="size-3.5" />
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="size-6 text-muted-foreground hover:text-destructive"
            title="Remove"
            onClick={() => removeWidget(widget.id)}
          >
            <X className="size-3.5" />
          </Button>
        </div>
      )}
    </div>
  )
}
