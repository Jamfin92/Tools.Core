import { ScrollArea } from "@/components/ui/scroll-area"
import { useEditorStore } from "@/lib/store"
import { PALETTE_DRAG_MIME } from "@/lib/widget-props"
import { WIDGET_REGISTRY, WIDGET_TYPES } from "@/lib/widget-registry"

export function Palette() {
  const addWidget = useEditorStore((s) => s.addWidget)
  const setDraggingType = useEditorStore((s) => s.setDraggingType)

  return (
    <aside className="flex w-52 shrink-0 flex-col border-r bg-muted/30">
      <div className="border-b px-4 py-3">
        <h2 className="text-sm font-semibold">Widgets</h2>
        <p className="text-xs text-muted-foreground">Drag onto the grid, or click to add</p>
      </div>
      <ScrollArea className="flex-1">
        <div className="flex flex-col gap-1.5 p-3">
          {WIDGET_TYPES.map((type) => {
            const def = WIDGET_REGISTRY[type]
            const Icon = def.icon
            return (
              <button
                key={type}
                type="button"
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData(PALETTE_DRAG_MIME, type)
                  e.dataTransfer.effectAllowed = "copy"
                  // Mirrored to the store: dataTransfer is unreadable during
                  // dragover, but the grid needs the type to size its placeholder.
                  setDraggingType(type)
                }}
                onDragEnd={() => setDraggingType(null)}
                onClick={() => addWidget(type)}
                className="flex cursor-grab items-center gap-2.5 rounded-md border bg-card px-3 py-2 text-left text-sm shadow-xs transition-colors hover:bg-accent hover:text-accent-foreground active:cursor-grabbing"
              >
                <Icon className="size-4 shrink-0 text-muted-foreground" />
                {def.label}
              </button>
            )
          })}
        </div>
      </ScrollArea>
    </aside>
  )
}
