import { useEffect, useState } from "react"
import { Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { deleteTemplate, getTemplate, listTemplates } from "@/lib/api"
import { useEditorStore } from "@/lib/store"
import { validateTemplate } from "@/lib/storage"
import type { TemplateSummaryDto } from "@/lib/types"

export function LoadTemplateDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const loadTemplate = useEditorStore((s) => s.loadTemplate)
  const [templates, setTemplates] = useState<TemplateSummaryDto[]>([])
  const [loading, setLoading] = useState(false)

  const refresh = () => {
    setLoading(true)
    listTemplates()
      .then(setTemplates)
      .catch((error) => toast.error(`Could not list templates: ${error.message}`))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    if (open) refresh()
  }, [open])

  const load = async (id: number) => {
    try {
      const dto = await getTemplate(id)
      loadTemplate(validateTemplate(JSON.parse(dto.layoutJson)), dto.id)
      toast.success(`Loaded "${dto.name}"`)
      onOpenChange(false)
    } catch (error) {
      toast.error(`Load failed: ${error instanceof Error ? error.message : String(error)}`)
    }
  }

  const remove = async (summary: TemplateSummaryDto) => {
    if (!confirm(`Delete "${summary.name}"? This cannot be undone.`)) return
    try {
      await deleteTemplate(summary.id)
      toast.success(`Deleted "${summary.name}"`)
      refresh()
    } catch (error) {
      toast.error(`Delete failed: ${error instanceof Error ? error.message : String(error)}`)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Load template</DialogTitle>
          <DialogDescription>Saved layouts on the server.</DialogDescription>
        </DialogHeader>
        {templates.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            {loading ? "Loading…" : "No templates saved yet."}
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead className="w-24" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {templates.map((t) => (
                <TableRow key={t.id}>
                  <TableCell className="font-medium">{t.name}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {/* SQLite drops the DateTimeKind, so timestamps may arrive without the Z suffix */}
                    {new Date(t.updatedUtc.endsWith("Z") ? t.updatedUtc : t.updatedUtc + "Z").toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button size="sm" variant="outline" onClick={() => load(t.id)}>
                        Load
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="size-8 text-muted-foreground hover:text-destructive"
                        title="Delete"
                        onClick={() => remove(t)}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </DialogContent>
    </Dialog>
  )
}
