import { ChartCard, ShareChart } from "@/components/charts"

const percent = new Intl.NumberFormat("vi-VN", { style: "percent" })

export default function Example() {
  return (
    <ChartCard className="w-full" title="Chi tiêu theo bộ phận" description="Triệu VND, tháng 12">
      <ShareChart
        label="Chi tiêu tháng 12 theo bộ phận"
        formatShare={(ratio) => percent.format(ratio)}
        parts={[
          { id: "production", label: "Sản xuất", value: 820, color: 1 },
          { id: "warehouse", label: "Kho vận", value: 410, color: 2 },
          { id: "office", label: "Văn phòng", value: 402, color: 3 },
        ]}
      />
    </ChartCard>
  )
}
