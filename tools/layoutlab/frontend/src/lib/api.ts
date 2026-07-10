import type { TemplateDto, TemplateSummaryDto } from "@/lib/types"

// Relative /api URLs work in both modes: the Vite dev server proxies to the
// API, and the production build is served by the API itself.
const BASE = "/api/templates"

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

async function handle<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const body = await response.text()
    throw new ApiError(response.status, body || response.statusText)
  }
  return response.status === 204 ? (undefined as T) : ((await response.json()) as T)
}

export function listTemplates(): Promise<TemplateSummaryDto[]> {
  return fetch(BASE).then((r) => handle<TemplateSummaryDto[]>(r))
}

export function getTemplate(id: number): Promise<TemplateDto> {
  return fetch(`${BASE}/${id}`).then((r) => handle<TemplateDto>(r))
}

export function createTemplate(name: string, layoutJson: string): Promise<TemplateDto> {
  return fetch(BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, layoutJson }),
  }).then((r) => handle<TemplateDto>(r))
}

export function updateTemplate(id: number, name: string, layoutJson: string): Promise<TemplateDto> {
  return fetch(`${BASE}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, layoutJson }),
  }).then((r) => handle<TemplateDto>(r))
}

export function deleteTemplate(id: number): Promise<void> {
  return fetch(`${BASE}/${id}`, { method: "DELETE" }).then((r) => handle<void>(r))
}
