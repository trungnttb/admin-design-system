import { BarsChart, ChartCard } from "@/components/charts"
import { formatNumber } from "@/lib/form-values"
import { uiLabels } from "@/lib/labels"

const SPENDING = [
  { month: "2026-09", spent: 2210, budget: 2300 },
  { month: "2026-10", spent: 2455, budget: 2400 },
  { month: "2026-11", spent: 2180, budget: 2400 },
  { month: "2026-12", spent: 1632, budget: 2400 },
]
const month = (value: string | number) => String(value).split("-").reverse().join("/")
const number = (value: string | number) => formatNumber(Number(value), "vi-VN")

export default function Example() {
  return (
    <ChartCard
      className="w-full"
      title="Chi tiêu so với ngân sách"
      description="Triệu VND"
      table={{
        rows: SPENDING,
        labels: uiLabels.vi.chartCard,
        columns: [
          { key: "month", label: "Tháng", format: month },
          { key: "spent", label: "Đã chi", format: number },
          { key: "budget", label: "Ngân sách", format: number },
        ],
      }}
    >
      <BarsChart
        label="Chi tiêu so với ngân sách theo tháng"
        data={SPENDING}
        x="month"
        formatX={month}
        formatValue={number}
        series={[
          { key: "spent", label: "Đã chi" },
          { key: "budget", label: "Ngân sách", color: "compare" },
        ]}
      />
    </ChartCard>
  )
}
