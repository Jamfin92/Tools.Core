import type { LayoutItem } from "react-grid-layout"
import type { LayoutTemplate } from "@/lib/types"
import { isWidgetType } from "@/lib/widget-registry"

const DRAFT_KEY = "layoutlab:draft"

export function saveDraft(template: LayoutTemplate): void {
  localStorage.setItem(DRAFT_KEY, JSON.stringify(template))
}

export function loadDraft(): LayoutTemplate | null {
  const raw = localStorage.getItem(DRAFT_KEY)
  if (!raw) return null
  try {
    return validateTemplate(JSON.parse(raw))
  } catch {
    return null
  }
}

export function clearDraft(): void {
  localStorage.removeItem(DRAFT_KEY)
}

export function exportTemplate(template: LayoutTemplate): void {
  const blob = new Blob([JSON.stringify(template, null, 2)], { type: "application/json" })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.download = `${template.name.replace(/[^a-z0-9-_ ]/gi, "").trim() || "layout"}.layoutlab.json`
  anchor.click()
  URL.revokeObjectURL(url)
}

export async function importTemplate(file: File): Promise<LayoutTemplate> {
  return validateTemplate(JSON.parse(await file.text()))
}

/**
 * Hand-rolled structural guard for anything crossing a trust boundary
 * (imported files, drafts, API payloads). Throws with a readable message.
 */
export function validateTemplate(value: unknown): LayoutTemplate {
  if (typeof value !== "object" || value === null) throw new Error("Not a JSON object.")
  const t = value as Record<string, unknown>

  if (t.schemaVersion !== 1) throw new Error(`Unsupported schemaVersion: ${String(t.schemaVersion)}`)
  if (typeof t.name !== "string" || !t.name.trim()) throw new Error("Missing template name.")

  const grid = t.gridConfig as Record<string, unknown> | undefined
  if (!grid || typeof grid !== "object") throw new Error("Missing gridConfig.")
  const cols = grid.cols as Record<string, unknown> | undefined
  for (const bp of ["lg", "md", "sm"] as const) {
    if (typeof cols?.[bp] !== "number") throw new Error(`gridConfig.cols.${bp} must be a number.`)
  }
  if (typeof grid.rowHeight !== "number") throw new Error("gridConfig.rowHeight must be a number.")
  if (!Array.isArray(grid.margin) || grid.margin.length !== 2)
    throw new Error("gridConfig.margin must be [x, y].")
  if (typeof grid.compact !== "boolean") throw new Error("gridConfig.compact must be a boolean.")

  if (!Array.isArray(t.widgets)) throw new Error("widgets must be an array.")
  const ids = new Set<string>()
  for (const w of t.widgets as Array<Record<string, unknown>>) {
    if (typeof w?.id !== "string") throw new Error("Every widget needs a string id.")
    if (!isWidgetType(w.type)) throw new Error(`Unknown widget type: ${String(w.type)}`)
    ids.add(w.id)
  }

  const layouts = t.layouts as Record<string, unknown> | undefined
  if (!layouts || typeof layouts !== "object") throw new Error("Missing layouts.")
  for (const bp of ["lg", "md", "sm"] as const) {
    const items = layouts[bp]
    if (items === undefined) continue
    if (!Array.isArray(items)) throw new Error(`layouts.${bp} must be an array.`)
    for (const item of items as Array<Partial<LayoutItem>>) {
      if (
        typeof item?.i !== "string" ||
        typeof item.x !== "number" ||
        typeof item.y !== "number" ||
        typeof item.w !== "number" ||
        typeof item.h !== "number"
      )
        throw new Error(`layouts.${bp} contains a malformed item.`)
      if (!ids.has(item.i)) throw new Error(`Layout item ${item.i} has no matching widget.`)
    }
  }

  return value as LayoutTemplate
}
