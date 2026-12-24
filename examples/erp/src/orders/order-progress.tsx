import { Steps, type StepState } from "@/components/steps"
import { useI18n } from "@/i18n/use-i18n"

import type { PurchaseOrder } from "./types"

const APPROVAL: Record<PurchaseOrder["status"], StepState> = {
  pending: "current",
  approved: "done",
  rejected: "failed",
}

export function OrderProgress({ order }: { order: PurchaseOrder }) {
  const { t, ui, date } = useI18n()
  return (
    <Steps
      label={t("steps.label")}
      labels={{
        ...ui.steps,
        failed: t("steps.failed"),
      }}
      steps={[
        {
          id: "created",
          label: t("steps.created"),
          description: date(order.createdAt),
          state: "done",
        },
        {
          id: "approval",
          label: t("steps.approval"),
          description:
            order.status === "pending"
              ? t("notice.due", { date: date(order.dueAt) })
              : t(`status.${order.status}`),
          state: APPROVAL[order.status],
        },
        {
          id: "received",
          label: t("steps.received"),
          state: order.status === "approved" ? "current" : "todo",
        },
      ]}
    />
  )
}
