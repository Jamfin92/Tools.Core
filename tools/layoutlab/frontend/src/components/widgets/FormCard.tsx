import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { WidgetComponentProps } from "@/lib/widget-props"

export function FormCard({ props }: WidgetComponentProps) {
  const title = (props.title as string) ?? "New Request"

  return (
    <Card className="flex h-full flex-col gap-2 overflow-hidden py-4">
      <CardHeader className="px-4">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
      </CardHeader>
      <CardContent className="min-h-0 flex-1 space-y-3 overflow-auto px-4">
        <div className="space-y-1.5">
          <Label htmlFor="ll-form-name">Requester name</Label>
          <Input id="ll-form-name" placeholder="Jane Smith" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ll-form-ref">Document reference</Label>
          <Input id="ll-form-ref" placeholder="DOC-0000" />
        </div>
        <Button size="sm" className="mt-1">
          Submit
        </Button>
      </CardContent>
    </Card>
  )
}
