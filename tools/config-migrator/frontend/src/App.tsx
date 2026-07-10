import { useState } from "react"
import { Check, Copy, Download, FileCode2, TriangleAlert } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Toaster } from "@/components/ui/sonner"

const SAMPLE = `<configuration>
  <appSettings>
    <add key="SiteName" value="Operations Portal" />
    <add key="Smtp:Host" value="mail.corp.local" />
    <add key="Smtp:Port" value="25" />
    <add key="MaxRetries" value="3" />
  </appSettings>
  <connectionStrings>
    <add name="Default"
         connectionString="Server=SQL01;Database=Ops;Integrated Security=true"
         providerName="System.Data.SqlClient" />
  </connectionStrings>
  <system.web>
    <compilation debug="true" targetFramework="4.8" />
  </system.web>
</configuration>`

interface ConvertResponse {
  appSettingsJson: string
  warnings: string[]
}

export default function App() {
  const [xml, setXml] = useState(SAMPLE)
  const [output, setOutput] = useState("")
  const [warnings, setWarnings] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)

  const convert = async () => {
    setBusy(true)
    try {
      const response = await fetch("/api/convert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ xml }),
      })
      if (!response.ok) {
        const problem = await response.json().catch(() => null)
        const message = problem?.errors?.xml?.[0] ?? `Request failed (${response.status})`
        toast.error(message)
        return
      }
      const body = (await response.json()) as ConvertResponse
      setOutput(body.appSettingsJson)
      setWarnings(body.warnings)
      toast.success("Converted")
    } catch (error) {
      toast.error(`Conversion failed: ${error instanceof Error ? error.message : String(error)}`)
    } finally {
      setBusy(false)
    }
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(output)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      toast.error("Clipboard unavailable — use Download instead.")
    }
  }

  const download = () => {
    const blob = new Blob([output], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement("a")
    anchor.href = url
    anchor.download = "appsettings.json"
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex h-screen flex-col bg-muted/20">
      <header className="flex items-center gap-3 border-b bg-background px-4 py-2.5">
        <FileCode2 className="size-5 text-primary" />
        <div>
          <h1 className="text-sm font-bold tracking-tight">
            Config<span className="text-primary">Migrator</span>
          </h1>
          <p className="text-xs text-muted-foreground">
            web.config / app.config → appsettings.json
          </p>
        </div>
        <div className="flex-1" />
        <Button onClick={convert} disabled={busy || !xml.trim()}>
          {busy ? "Converting…" : "Convert"}
        </Button>
      </header>

      <main className="grid min-h-0 flex-1 grid-cols-1 gap-4 p-4 lg:grid-cols-2">
        <Card className="flex min-h-0 flex-col gap-3 py-4">
          <CardHeader className="px-4">
            <CardTitle className="text-sm">
              <Label htmlFor="cm-input">web.config XML</Label>
            </CardTitle>
          </CardHeader>
          <CardContent className="min-h-0 flex-1 px-4">
            <Textarea
              id="cm-input"
              value={xml}
              onChange={(e) => setXml(e.target.value)}
              spellCheck={false}
              className="h-full resize-none font-mono text-xs"
              placeholder="Paste your web.config or app.config here"
            />
          </CardContent>
        </Card>

        <div className="flex min-h-0 flex-col gap-4">
          <Card className="flex min-h-0 flex-1 flex-col gap-3 py-4">
            <CardHeader className="flex-row items-center justify-between space-y-0 px-4">
              <CardTitle className="text-sm">appsettings.json</CardTitle>
              <div className="flex gap-1.5">
                <Button variant="outline" size="sm" onClick={copy} disabled={!output}>
                  {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
                  {copied ? "Copied" : "Copy"}
                </Button>
                <Button variant="outline" size="sm" onClick={download} disabled={!output}>
                  <Download className="size-4" />
                  Download
                </Button>
              </div>
            </CardHeader>
            <CardContent className="min-h-0 flex-1 px-4">
              <pre
                data-testid="output"
                className="h-full overflow-auto rounded-md border bg-muted/40 p-3 font-mono text-xs"
              >
                {output || "Converted JSON appears here."}
              </pre>
            </CardContent>
          </Card>

          {warnings.length > 0 && (
            <Card className="max-h-56 gap-2 overflow-auto py-4">
              <CardHeader className="px-4">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <TriangleAlert className="size-4 text-amber-500" />
                  Manual follow-ups
                  <Badge variant="secondary">{warnings.length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-1.5 px-4">
                {warnings.map((warning, i) => (
                  <p key={i} className="text-xs leading-relaxed text-muted-foreground">
                    • {warning}
                  </p>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </main>
      <Toaster position="bottom-center" />
    </div>
  )
}
