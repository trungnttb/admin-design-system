import { ChartCard, TrendChart } from "@/components/charts"

const ORDERS = [
  { month: "7", production: 14, warehouse: 9 },
  { month: "8", production: 12, warehouse: 11 },
  { month: "9", production: 19, warehouse: 12 },
  { month: "10", production: 22, warehouse: 13 },
  { month: "11", production: 16, warehouse: 12 },
  { month: "12", production: 9, warehouse: 6 },
]

export default function Example() {
  return (
    <ChartCard className="w-full" title="Số đơn theo bộ phận">
      <TrendChart
        label="Số đơn theo bộ phận, từ tháng 7 đến tháng 12"
        data={ORDERS}
        x="month"
        formatX={(value) => `Tháng ${value}`}
        series={[
          { key: "production", label: "Sản xuất", color: 1 },
          { key: "warehouse", label: "Kho vận", color: 2 },
        ]}
      />
    </ChartCard>
  )
}
