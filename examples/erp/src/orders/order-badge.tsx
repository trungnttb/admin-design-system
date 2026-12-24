import {
  CircleCheck,
  CircleDashed,
  CircleX,
  Clock,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react"

import { StatusBadge, type StatusTone } from "@/components/status-badge"
import { useI18n } from "@/i18n/use-i18n"

import type { OrderFlag } from "./types"

const LOOK: Record<OrderFlag["kind"], { icon: LucideIcon; tone: StatusTone }> =
  {
    pending: { icon: CircleDashed, tone: "neutral" },
    late: { icon: Clock, tone: "danger" },
    over: { icon: TriangleAlert, tone: "warning" },
    approved: { icon: CircleCheck, tone: "success" },
    rejected: { icon: CircleX, tone: "neutral" },
  }

export function OrderBadge({ flag }: { flag: OrderFlag }) {
  const { t, percent } = useI18n()
  const { icon, tone } = LOOK[flag.kind]
  const label =
    flag.kind === "late"
      ? t("status.late", { days: flag.days })
      : flag.kind === "over"
        ? Number.isFinite(flag.ratio)
          ? t("status.over", { percent: percent(flag.ratio) })
          : t("dashboard.over")
        : t(`status.${flag.kind}`)
  return (
    <StatusBadge tone={tone} icon={icon}>
      {label}
    </StatusBadge>
  )
}
