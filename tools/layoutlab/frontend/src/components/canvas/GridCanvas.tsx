import type { LayoutItem, ResponsiveLayouts } from "react-grid-layout"
import {
  ResponsiveGridLayout,
  noCompactor,
  useContainerWidth,
  verticalCompactor,
} from "react-grid-layout"
import { WidgetFrame } from "@/components/canvas/WidgetFrame"
import { useEditorStore } from "@/lib/store"
import type { Breakpoint } from "@/lib/types"
import { BREAKPOINTS } from "@/lib/types"
import { cn } from "@/lib/utils"
import { WIDGET_REGISTRY } from "@/lib/widget-registry"
import { PALETTE_DRAG_MIME } from "@/lib/widget-props"

export function GridCanvas() {
  const template = useEditorStore((s) => s.template)
  const previewMode = useEditorStore((s) => s.previewMode)
  const addWidget = useEditorStore((s) => s.addWidget)
  const updateLayouts = useEditorStore((s) => s.updateLayouts)

  const { width, containerRef, mounted } = useContainerWidth()

  const editable = !previewMode
  const { gridConfig } = template

  const handleDrop = (_layout: readonly LayoutItem[], item: LayoutItem | undefined, e: Event) => {
    const dragEvent = e as unknown as React.DragEvent["nativeEvent"]
    const raw = dragEvent.dataTransfer?.getData(PALETTE_DRAG_MIME)
    const type = raw && raw in WIDGET_REGISTRY ? (raw as keyof typeof WIDGET_REGISTRY) : useEditorStore.getState().draggingType
    if (type && item) addWidget(type, { x: item.x, y: item.y })
    useEditorStore.getState().setDraggingType(null)
  }

  // dataTransfer payloads are unreadable during dragover (HTML5 spec), so the
  // placeholder size comes from the palette's mirror of the dragged type.
  const handleDropDragOver = () => {
    const type = useEditorStore.getState().draggingType
    if (!type) return
    const { w, h } = WIDGET_REGISTRY[type].defaultSize
    return { w, h }
  }

  const handleLayoutChange = (
    _current: readonly LayoutItem[],
    all: ResponsiveLayouts<Breakpoint>,
  ) => {
    updateLayouts({
      lg: [...(all.lg ?? [])],
      md: [...(all.md ?? [])],
      sm: [...(all.sm ?? [])],
    })
  }

  return (
    <div
      ref={containerRef}
      className={cn(
        "min-h-full rounded-lg",
        editable &&
          "bg-[radial-gradient(circle,_var(--border)_1px,_transparent_1px)] [background-size:24px_24px]",
      )}
    >
      {mounted && (
        <ResponsiveGridLayout<Breakpoint>
          width={width}
          breakpoints={BREAKPOINTS}
          cols={gridConfig.cols}
          layouts={template.layouts}
          rowHeight={gridConfig.rowHeight}
          margin={gridConfig.margin}
          compactor={gridConfig.compact ? verticalCompactor : noCompactor}
          dragConfig={{ enabled: editable, handle: ".widget-drag-handle" }}
          resizeConfig={{ enabled: editable }}
          dropConfig={{ enabled: editable, onDragOver: handleDropDragOver }}
          onDrop={handleDrop}
          onLayoutChange={handleLayoutChange}
        >
          {template.widgets.map((widget) => (
            <div key={widget.id}>
              <WidgetFrame widget={widget} />
            </div>
          ))}
        </ResponsiveGridLayout>
      )}
      {template.widgets.length === 0 && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <p className="text-sm text-muted-foreground">
            Drag a widget from the palette, or click one to add it here.
          </p>
        </div>
      )}
    </div>
  )
}
