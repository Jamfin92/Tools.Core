import { Settings2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { useEditorStore } from "@/lib/store"

export function GridConfigControls() {
  const gridConfig = useEditorStore((s) => s.template.gridConfig)
  const setGridConfig = useEditorStore((s) => s.setGridConfig)

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm">
          <Settings2 className="size-4" />
          Grid
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 space-y-4">
        <div className="space-y-2">
          <div className="flex justify-between">
            <Label>Columns (desktop)</Label>
            <span className="text-sm text-muted-foreground">{gridConfig.cols.lg}</span>
          </div>
          <Slider
            min={4}
            max={24}
            step={1}
            value={[gridConfig.cols.lg]}
            onValueChange={([lg]) => setGridConfig({ cols: { ...gridConfig.cols, lg } })}
          />
        </div>
        <div className="space-y-2">
          <div className="flex justify-between">
            <Label>Row height</Label>
            <span className="text-sm text-muted-foreground">{gridConfig.rowHeight}px</span>
          </div>
          <Slider
            min={20}
            max={100}
            step={5}
            value={[gridConfig.rowHeight]}
            onValueChange={([rowHeight]) => setGridConfig({ rowHeight })}
          />
        </div>
        <div className="space-y-2">
          <div className="flex justify-between">
            <Label>Gap</Label>
            <span className="text-sm text-muted-foreground">{gridConfig.margin[0]}px</span>
          </div>
          <Slider
            min={0}
            max={32}
            step={2}
            value={[gridConfig.margin[0]]}
            onValueChange={([gap]) => setGridConfig({ margin: [gap, gap] })}
          />
        </div>
        <div className="flex items-center justify-between">
          <Label htmlFor="ll-compact">Snap upward (compact)</Label>
          <Switch
            id="ll-compact"
            checked={gridConfig.compact}
            onCheckedChange={(compact) => setGridConfig({ compact })}
          />
        </div>
      </PopoverContent>
    </Popover>
  )
}
