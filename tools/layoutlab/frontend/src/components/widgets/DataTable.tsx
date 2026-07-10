import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { WidgetComponentProps } from "@/lib/widget-props"

const ROWS = [
  { id: "REQ-1041", requester: "M. Alvarez", status: "Pending", updated: "Today" },
  { id: "REQ-1040", requester: "J. Chen", status: "Approved", updated: "Today" },
  { id: "REQ-1039", requester: "S. Patel", status: "In Review", updated: "Yesterday" },
  { id: "REQ-1038", requester: "K. O'Brien", status: "Approved", updated: "Jul 8" },
  { id: "REQ-1037", requester: "T. Nguyen", status: "Rejected", updated: "Jul 7" },
]

export function DataTable({ props }: WidgetComponentProps) {
  const title = (props.title as string) ?? "Recent Requests"

  return (
    <Card className="flex h-full flex-col gap-2 overflow-hidden py-4">
      <CardHeader className="px-4">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
      </CardHeader>
      <CardContent className="min-h-0 flex-1 overflow-auto px-4">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Requester</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Updated</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {ROWS.map((row) => (
              <TableRow key={row.id}>
                <TableCell className="font-mono text-xs">{row.id}</TableCell>
                <TableCell>{row.requester}</TableCell>
                <TableCell>
                  <Badge variant={row.status === "Rejected" ? "destructive" : "secondary"}>
                    {row.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-muted-foreground">{row.updated}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
