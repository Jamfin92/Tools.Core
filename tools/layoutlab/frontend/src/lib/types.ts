import type { LayoutItem } from "react-grid-layout"

export type Breakpoint = "lg" | "md" | "sm"

export type WidgetType =
  | "statCard"
  | "dataTable"
  | "chartPlaceholder"
  | "formCard"
  | "navMenu"
  | "headerBanner"
  | "embedCard"
  | "textBlock"

export interface WidgetInstance {
  id: string
  type: WidgetType
  props: Record<string, unknown>
}

export interface GridSettings {
  cols: Record<Breakpoint, number>
  rowHeight: number
  margin: [number, number]
  compact: boolean
}

/**
 * The single serializable document: sent to the API as LayoutJson,
 * autosaved to localStorage, and used for export/import files.
 * Geometry lives in `layouts` (per breakpoint); content lives in
 * `widgets`; they join on layoutItem.i === widget.id.
 */
export interface LayoutTemplate {
  schemaVersion: 1
  name: string
  gridConfig: GridSettings
  widgets: WidgetInstance[]
  layouts: Partial<Record<Breakpoint, LayoutItem[]>>
}

export const BREAKPOINTS: Record<Breakpoint, number> = { lg: 996, md: 640, sm: 0 }

export function emptyTemplate(): LayoutTemplate {
  return {
    schemaVersion: 1,
    name: "Untitled layout",
    gridConfig: {
      cols: { lg: 12, md: 8, sm: 4 },
      rowHeight: 40,
      margin: [12, 12],
      compact: true,
    },
    widgets: [],
    layouts: { lg: [], md: [], sm: [] },
  }
}

// API contracts (mirror LayoutLab.Api/Contracts/TemplateDtos.cs)
export interface TemplateSummaryDto {
  id: number
  name: string
  updatedUtc: string
}

export interface TemplateDto extends TemplateSummaryDto {
  layoutJson: string
  createdUtc: string
}
