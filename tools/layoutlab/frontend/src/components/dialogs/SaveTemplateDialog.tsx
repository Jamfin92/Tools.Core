import { useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ApiError, createTemplate, listTemplates, updateTemplate } from "@/lib/api"
import { useEditorStore } from "@/lib/store"

export function SaveTemplateDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const template = useEditorStore((s) => s.template)
  const templateId = useEditorStore((s) => s.templateId)
  const setName = useEditorStore((s) => s.setName)
  const setTemplateId = useEditorStore((s) => s.setTemplateId)
  const [saving, setSaving] = useState(false)

  const save = async () => {
    setSaving(true)
    const layoutJson = JSON.stringify(template)
    try {
      if (templateId !== null) {
        await updateTemplate(templateId, template.name, layoutJson)
        toast.success(`Updated "${template.name}"`)
      } else {
        const created = await createTemplate(template.name, layoutJson)
        setTemplateId(created.id)
        toast.success(`Saved "${template.name}"`)
      }
      onOpenChange(false)
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        // A different template already owns this name — offer to overwrite it.
        const existing = (await listTemplates()).find((t) => t.name === template.name)
        if (existing && confirm(`"${template.name}" already exists. Overwrite it?`)) {
          await updateTemplate(existing.id, template.name, layoutJson)
          setTemplateId(existing.id)
          toast.success(`Overwrote "${template.name}"`)
          onOpenChange(false)
        }
      } else {
        toast.error(`Save failed: ${error instanceof Error ? error.message : String(error)}`)
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Save template</DialogTitle>
          <DialogDescription>
            {templateId !== null
              ? "Updates the previously saved template."
              : "Stores the current layout on the server."}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-1.5">
          <Label htmlFor="ll-save-name">Template name</Label>
          <Input
            id="ll-save-name"
            value={template.name}
            maxLength={100}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !saving && save()}
          />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={save} disabled={saving || !template.name.trim()}>
            {saving ? "Saving…" : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
