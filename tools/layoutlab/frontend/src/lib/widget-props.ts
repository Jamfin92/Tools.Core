export interface WidgetComponentProps {
  props: Record<string, unknown>
  preview: boolean
}

/** dataTransfer key used when dragging a palette item onto the grid. */
export const PALETTE_DRAG_MIME = "application/x-layoutlab-widget"
