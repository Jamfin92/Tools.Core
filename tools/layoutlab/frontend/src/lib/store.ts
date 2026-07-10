import type { LayoutItem } from "react-grid-layout"
import { temporal } from "zundo"
import { create } from "zustand"
import type {
  Breakpoint,
  GridSettings,
  LayoutTemplate,
  WidgetType,
} from "@/lib/types"
import { emptyTemplate } from "@/lib/types"
import { WIDGET_REGISTRY } from "@/lib/widget-registry"

const ALL_BREAKPOINTS: Breakpoint[] = ["lg", "md", "sm"]

interface EditorState {
  template: LayoutTemplate
  /** Server id when the current template was loaded from / saved to the API. */
  templateId: number | null
  previewMode: boolean
  /**
   * Widget type currently dragged from the palette. Mirrored here because
   * HTML5 dataTransfer.getData() is unreadable during dragover, and the grid
   * needs the type mid-drag to size the drop placeholder.
   */
  draggingType: WidgetType | null

  setName: (name: string) => void
  setGridConfig: (patch: Partial<GridSettings>) => void
  addWidget: (type: WidgetType, position?: { x: number; y: number }) => void
  removeWidget: (id: string) => void
  updateWidgetProps: (id: string, props: Record<string, unknown>) => void
  updateLayouts: (layouts: LayoutTemplate["layouts"]) => void
  loadTemplate: (template: LayoutTemplate, templateId: number | null) => void
  reset: () => void
  setPreviewMode: (on: boolean) => void
  setDraggingType: (type: WidgetType | null) => void
  setTemplateId: (id: number | null) => void
}

function nextY(items: LayoutItem[]): number {
  return items.reduce((max, item) => Math.max(max, item.y + item.h), 0)
}

export const useEditorStore = create<EditorState>()(
  temporal(
    (set) => ({
      template: emptyTemplate(),
      templateId: null,
      previewMode: false,
      draggingType: null,

      setName: (name) =>
        set((state) => ({ template: { ...state.template, name } })),

      setGridConfig: (patch) =>
        set((state) => ({
          template: {
            ...state.template,
            gridConfig: { ...state.template.gridConfig, ...patch },
          },
        })),

      addWidget: (type, position) =>
        set((state) => {
          const def = WIDGET_REGISTRY[type]
          const id = crypto.randomUUID().slice(0, 8)
          const layouts = { ...state.template.layouts }
          for (const bp of ALL_BREAKPOINTS) {
            const items = layouts[bp] ?? []
            const cols = state.template.gridConfig.cols[bp]
            const w = Math.min(def.defaultSize.w, cols)
            const x = Math.min(position?.x ?? 0, Math.max(0, cols - w))
            const y = position?.y ?? nextY(items)
            layouts[bp] = [
              ...items,
              { i: id, x, y, w, h: def.defaultSize.h, minW: Math.min(def.defaultSize.minW, cols), minH: def.defaultSize.minH },
            ]
          }
          return {
            template: {
              ...state.template,
              widgets: [
                ...state.template.widgets,
                { id, type, props: { ...def.defaultProps } },
              ],
              layouts,
            },
          }
        }),

      removeWidget: (id) =>
        set((state) => {
          const layouts = { ...state.template.layouts }
          for (const bp of ALL_BREAKPOINTS) {
            layouts[bp] = (layouts[bp] ?? []).filter((item) => item.i !== id)
          }
          return {
            template: {
              ...state.template,
              widgets: state.template.widgets.filter((w) => w.id !== id),
              layouts,
            },
          }
        }),

      updateWidgetProps: (id, props) =>
        set((state) => ({
          template: {
            ...state.template,
            widgets: state.template.widgets.map((w) =>
              w.id === id ? { ...w, props: { ...w.props, ...props } } : w,
            ),
          },
        })),

      updateLayouts: (layouts) =>
        set((state) => ({ template: { ...state.template, layouts } })),

      loadTemplate: (template, templateId) => set({ template, templateId }),

      reset: () => set({ template: emptyTemplate(), templateId: null }),

      setPreviewMode: (on) => set({ previewMode: on }),
      setDraggingType: (type) => set({ draggingType: type }),
      setTemplateId: (id) => set({ templateId: id }),
    }),
    {
      // Only the document participates in undo/redo — not UI flags.
      partialize: (state) => ({ template: state.template }),
      limit: 100,
    },
  ),
)

export const useTemporalStore = () => useEditorStore.temporal
