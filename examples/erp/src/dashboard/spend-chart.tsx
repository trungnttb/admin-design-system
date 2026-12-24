import { useState } from "react"

import { BarsChart, ChartCard } from "@/components/charts"
import { SegmentedControl } from "@/components/segmented-control"
import { useI18n } from "@/i18n/use-i18n"

import { SAMPLE_SPEND } from "./sample-spend"

const RANGES = [3, 6, 12]

export function SpendChart() {
  const { t, ui, number, percent, month } = useI18n()
  const [range, setRange] = useState(6)
  const data = SAMPLE_SPEND.slice(-range)
  const spent = data.reduce((sum, item) => sum + item.spent, 0)
  const budget = data.reduce((sum, item) => sum + item.budget, 0)
  const amount = (value: string | number) => number(Number(value))

  return (
    <ChartCard
      data-testid="chart-spend"
      title={t("dashboard.spend")}
      description={t("dashboard.spendHint")}
      action={
        <SegmentedControl
          data-testid="spend-range"
          label={t("dashboard.range")}
          options={RANGES.map((count) => ({
            value: String(count),
            label: t("dashboard.months", { count }),
          }))}
          value={String(range)}
          onChange={(value) => setRange(Number(value))}
        />
      }
      table={{
        rows: data,
        columns: [
          {
            key: "month",
            label: t("chart.month"),
            format: (value) => month(String(value)),
          },
          { key: "spent", label: t("dashboard.spent"), format: amount },
          { key: "budget", label: t("dashboard.budget"), format: amount },
        ],
        labels: ui.chartCard,
      }}
    >
      <p className="flex flex-wrap items-baseline gap-x-3">
        <span className="text-2xl font-semibold tracking-tight tabular-nums">
          {number(spent)} / {number(budget)}
        </span>
        <span className="text-sm text-muted-foreground">
          {t("dashboard.spentShare", { percent: percent(spent / budget) })}
        </span>
      </p>
      <BarsChart
        label={t("dashboard.spend")}
        data={data}
        x="month"
        formatX={month}
        formatValue={number}
        series={[
          { key: "spent", label: t("dashboard.spent") },
          { key: "budget", label: t("dashboard.budget"), color: "compare" },
        ]}
      />
    </ChartCard>
  )
}
