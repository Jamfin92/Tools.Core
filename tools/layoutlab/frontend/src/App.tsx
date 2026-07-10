import { useEffect } from "react"
import { toast } from "sonner"
import { GridCanvas } from "@/components/canvas/GridCanvas"
import { Palette } from "@/components/palette/Palette"
import { Toolbar } from "@/components/toolbar/Toolbar"
import { Button } from "@/components/ui/button"
import { Toaster } from "@/components/ui/sonner"
import { useEditorStore } from "@/lib/store"
import { loadDraft, saveDraft } from "@/lib/storage"

export default function App() {
  const previewMode = useEditorStore((s) => s.previewMode)
  const setPreviewMode = useEditorStore((s) => s.setPreviewMode)

  // Draft autosave: any template change lands in localStorage (debounced).
  useEffect(() => {
    let timer: number | undefined
    const unsubscribe = useEditorStore.subscribe((state, prev) => {
      if (state.template === prev.template) return
      window.clearTimeout(timer)
      timer = window.setTimeout(() => saveDraft(state.template), 500)
    })
    return () => {
      unsubscribe()
      window.clearTimeout(timer)
    }
  }, [])

  // Offer to restore a draft from a previous session (once, on boot).
  useEffect(() => {
    const draft = loadDraft()
    if (!draft || draft.widgets.length === 0) return
    toast(`Draft "${draft.name}" found`, {
      description: "Restore your unsaved layout from last session?",
      action: {
        label: "Restore",
        onClick: () => {
          useEditorStore.getState().loadTemplate(draft, null)
          useEditorStore.temporal.getState().clear()
        },
      },
      duration: 10000,
    })
  }, [])

  // Undo/redo keyboard shortcuts.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== "z") return
      const target = e.target as HTMLElement
      if (target.tagName === "INPUT" || target.tagName === "TEXTAREA") return
      e.preventDefault()
      const temporal = useEditorStore.temporal.getState()
      if (e.shiftKey) temporal.redo()
      else temporal.undo()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  return (
    <div className="flex h-screen flex-col bg-muted/20">
      {!previewMode && <Toolbar />}
      <div className="flex min-h-0 flex-1">
        {!previewMode && <Palette />}
        <main className="relative min-w-0 flex-1 overflow-auto p-4">
          <GridCanvas />
        </main>
      </div>
      {previewMode && (
        <Button
          className="fixed bottom-4 right-4 z-50 shadow-lg"
          onClick={() => setPreviewMode(false)}
        >
          Exit preview
        </Button>
      )}
      <Toaster position="bottom-center" />
    </div>
  )
}
