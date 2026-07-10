import { useRef, useState } from "react"
import { Download, Eye, FolderOpen, Redo2, Save, Undo2, Upload } from "lucide-react"
import { toast } from "sonner"
import { useStore } from "zustand"
import { LoadTemplateDialog } from "@/components/dialogs/LoadTemplateDialog"
import { SaveTemplateDialog } from "@/components/dialogs/SaveTemplateDialog"
import { GridConfigControls } from "@/components/toolbar/GridConfigControls"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { useEditorStore } from "@/lib/store"
import { exportTemplate, importTemplate } from "@/lib/storage"

export function Toolbar() {
  const template = useEditorStore((s) => s.template)
  const setName = useEditorStore((s) => s.setName)
  const previewMode = useEditorStore((s) => s.previewMode)
  const setPreviewMode = useEditorStore((s) => s.setPreviewMode)
  const loadTemplate = useEditorStore((s) => s.loadTemplate)

  const { undo, redo, pastStates, futureStates } = useStore(useEditorStore.temporal)

  const [saveOpen, setSaveOpen] = useState(false)
  const [loadOpen, setLoadOpen] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const onImportFile = async (file: File | undefined) => {
    if (!file) return
    try {
      loadTemplate(await importTemplate(file), null)
      toast.success(`Imported "${file.name}"`)
    } catch (error) {
      toast.error(`Import failed: ${error instanceof Error ? error.message : String(error)}`)
    }
  }

  return (
    <header className="flex items-center gap-2 border-b bg-background px-4 py-2">
      <span className="mr-2 select-none text-sm font-bold tracking-tight">
        Layout<span className="text-primary">Lab</span>
      </span>

      <Input
        value={template.name}
        onChange={(e) => setName(e.target.value)}
        maxLength={100}
        className="h-8 w-56"
        aria-label="Template name"
      />

      <Separator orientation="vertical" className="mx-1 h-6!" />

      <Button variant="ghost" size="icon" className="size-8" title="Undo (Ctrl+Z)"
        onClick={() => undo()} disabled={pastStates.length === 0}>
        <Undo2 className="size-4" />
      </Button>
      <Button variant="ghost" size="icon" className="size-8" title="Redo (Ctrl+Shift+Z)"
        onClick={() => redo()} disabled={futureStates.length === 0}>
        <Redo2 className="size-4" />
      </Button>

      <div className="flex-1" />

      <GridConfigControls />

      <Separator orientation="vertical" className="mx-1 h-6!" />

      <Button variant="outline" size="sm" onClick={() => setSaveOpen(true)}>
        <Save className="size-4" /> Save
      </Button>
      <Button variant="outline" size="sm" onClick={() => setLoadOpen(true)}>
        <FolderOpen className="size-4" /> Load
      </Button>
      <Button variant="outline" size="sm" title="Download as JSON file"
        onClick={() => exportTemplate(template)}>
        <Download className="size-4" /> Export
      </Button>
      <Button variant="outline" size="sm" title="Import a .layoutlab.json file"
        onClick={() => fileInputRef.current?.click()}>
        <Upload className="size-4" /> Import
      </Button>
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={(e) => {
          onImportFile(e.target.files?.[0])
          e.target.value = ""
        }}
      />

      <Separator orientation="vertical" className="mx-1 h-6!" />

      <label className="flex cursor-pointer items-center gap-2 text-sm">
        <Eye className="size-4 text-muted-foreground" />
        Preview
        <Switch checked={previewMode} onCheckedChange={setPreviewMode} />
      </label>

      <SaveTemplateDialog open={saveOpen} onOpenChange={setSaveOpen} />
      <LoadTemplateDialog open={loadOpen} onOpenChange={setLoadOpen} />
    </header>
  )
}
