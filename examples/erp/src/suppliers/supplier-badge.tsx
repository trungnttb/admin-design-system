import { CircleCheck, CirclePause } from "lucide-react"

import { StatusBadge } from "@/components/status-badge"
import { useI18n } from "@/i18n/use-i18n"

import type { Supplier } from "./types"

export function SupplierBadge({ status }: { status: Supplier["status"] }) {
  const { t } = useI18n()
  const active = status === "active"
  return (
    <StatusBadge
      tone={active ? "success" : "neutral"}
      icon={active ? CircleCheck : CirclePause}
    >
      {t(`suppliers.status.${status}`)}
    </StatusBadge>
  )
}
