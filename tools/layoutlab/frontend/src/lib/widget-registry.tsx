import type { LucideIcon } from "lucide-react"
import {
  AppWindow,
  BarChart3,
  FileText,
  Gauge,
  Globe,
  List,
  PanelTop,
  Table2,
} from "lucide-react"
import { ChartPlaceholder } from "@/components/widgets/ChartPlaceholder"
import { DataTable } from "@/components/widgets/DataTable"
import { EmbedCard } from "@/components/widgets/EmbedCard"
import { FormCard } from "@/components/widgets/FormCard"
import { HeaderBanner } from "@/components/widgets/HeaderBanner"
import { NavMenu } from "@/components/widgets/NavMenu"
import { StatCard } from "@/components/widgets/StatCard"
import { TextBlock } from "@/components/widgets/TextBlock"
import type { WidgetComponentProps } from "@/lib/widget-props"
import type { WidgetType } from "@/lib/types"

export interface WidgetDef {
  type: WidgetType
  label: string
  icon: LucideIcon
  defaultSize: { w: number; h: number; minW: number; minH: number }
  defaultProps: Record<string, unknown>
  component: React.ComponentType<WidgetComponentProps>
}

/**
 * Single source of truth for widget kinds: the palette lists it, the canvas
 * renders from it, and drops/click-to-add take their default geometry from it.
 */
export const WIDGET_REGISTRY: Record<WidgetType, WidgetDef> = {
  headerBanner: {
    type: "headerBanner",
    label: "Header Banner",
    icon: PanelTop,
    defaultSize: { w: 12, h: 2, minW: 4, minH: 2 },
    defaultProps: { title: "Operations Portal", breadcrumb: "Home / Dashboard" },
    component: HeaderBanner,
  },
  navMenu: {
    type: "navMenu",
    label: "Nav Menu",
    icon: List,
    defaultSize: { w: 2, h: 6, minW: 2, minH: 4 },
    defaultProps: { title: "Navigation" },
    component: NavMenu,
  },
  statCard: {
    type: "statCard",
    label: "Stat Card",
    icon: Gauge,
    defaultSize: { w: 3, h: 3, minW: 2, minH: 2 },
    defaultProps: { title: "Open Requests", value: "1,284", delta: "+12.4%" },
    component: StatCard,
  },
  chartPlaceholder: {
    type: "chartPlaceholder",
    label: "Chart",
    icon: BarChart3,
    defaultSize: { w: 4, h: 5, minW: 2, minH: 3 },
    defaultProps: { title: "Volume by Month" },
    component: ChartPlaceholder,
  },
  dataTable: {
    type: "dataTable",
    label: "Data Table",
    icon: Table2,
    defaultSize: { w: 6, h: 7, minW: 4, minH: 4 },
    defaultProps: { title: "Recent Requests" },
    component: DataTable,
  },
  formCard: {
    type: "formCard",
    label: "Form",
    icon: AppWindow,
    defaultSize: { w: 4, h: 6, minW: 3, minH: 4 },
    defaultProps: { title: "New Request" },
    component: FormCard,
  },
  embedCard: {
    type: "embedCard",
    label: "Embed / IFrame",
    icon: Globe,
    defaultSize: { w: 6, h: 6, minW: 3, minH: 3 },
    defaultProps: { url: "https://example.com" },
    component: EmbedCard,
  },
  textBlock: {
    type: "textBlock",
    label: "Text Block",
    icon: FileText,
    defaultSize: { w: 4, h: 3, minW: 2, minH: 2 },
    defaultProps: {},
    component: TextBlock,
  },
}

export const WIDGET_TYPES = Object.keys(WIDGET_REGISTRY) as WidgetType[]

export function isWidgetType(value: unknown): value is WidgetType {
  return typeof value === "string" && value in WIDGET_REGISTRY
}
