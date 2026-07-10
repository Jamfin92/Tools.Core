import { useCallback, useMemo } from "react"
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
import { WIDGET_REGISTRY, isWidgetType } from "@/lib/widget-registry"
import { PALETTE_DRAG_MIME } from "@/lib/widget-props"

export function GridCanvas() {
  const template = useEditorStore((s) => s.template)
  const previewMode = useEditorStore((s) => s.previewMode)
  const addWidget = useEditorStore((s) => s.addWidget)
  const updateLayouts = useEditorStore((s) => s.updateLayouts)

  const { width, containerRef, mounted } = useContainerWidth()

  const editable = !previewMode
  const { gridConfig } = template

  const handleDrop = useCallback(
    (_layout: readonly LayoutItem[], item: LayoutItem | undefined, e: Event) => {
      const dragEvent = e as unknown as React.DragEvent["nativeEvent"]
      const raw = dragEvent.dataTransfer?.getData(PALETTE_DRAG_MIME)
      const type = isWidgetType(raw) ? raw : useEditorStore.getState().draggingType
      const position = item ? { x: item.x, y: item.y } : undefined
      // Commit after RGL finishes its drop cleanup — adding the widget
      // synchronously re-renders the grid mid-drop and loops React updates.
      setTimeout(() => {
        if (type) addWidget(type, position)
        useEditorStore.getState().setDraggingType(null)
      }, 0)
    },
    [addWidget],
  )

  // dataTransfer payloads are unreadable during dragover (HTML5 spec), so the
  // placeholder size comes from the palette's mirror of the dragged type.
  const handleDropDragOver = useCallback(() => {
    const type = useEditorStore.getState().draggingType
    if (!type) return
    const { w, h } = WIDGET_REGISTRY[type].defaultSize
    return { w, h }
  }, [])

  const handleLayoutChange = useCallback(
    (_current: readonly LayoutItem[], all: ResponsiveLayouts<Breakpoint>) => {
      // While dragging in from the palette, RGL injects a placeholder item with
      // no matching widget child. Persisting it echoes a layout RGL then has to
      // re-correct — an infinite update loop (React #185). Ignore those frames;
      // onDrop commits the real widget.
      const items = [...(all.lg ?? []), ...(all.md ?? []), ...(all.sm ?? [])]
      if (items.some((item) => item.i === "__dropping-elem__")) return
      updateLayouts({
        lg: [...(all.lg ?? [])],
        md: [...(all.md ?? [])],
        sm: [...(all.sm ?? [])],
      })
    },
    [updateLayouts],
  )

  // Stable config identities: RGL re-runs internal effects when these change,
  // so fresh object literals every render would churn it during drag cycles.
  const dragConfig = useMemo(
    () => ({ enabled: editable, handle: ".widget-drag-handle" }),
    [editable],
  )
  const resizeConfig = useMemo(() => ({ enabled: editable }), [editable])
  const dropConfig = useMemo(
    () => ({ enabled: editable, onDragOver: handleDropDragOver }),
    [editable, handleDropDragOver],
  )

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
          dragConfig={dragConfig}
          resizeConfig={resizeConfig}
          dropConfig={dropConfig}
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
