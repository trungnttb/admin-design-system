import { Heatmap } from "@/components/heatmap"
import { uiLabels } from "@/lib/labels"

export default function Example() {
  return (
    <Heatmap
      label="Số đơn tạo theo ngày và giờ"
      rows={["T2", "T3", "T4", "T5", "T6"]}
      columns={["8h", "10h", "12h", "14h", "16h", "18h"]}
      values={[
        [1, 6, 9, 4, 7, 5],
        [0, 5, 8, 3, 9, 6],
        [2, 7, 11, 5, 8, 4],
        [1, 4, 9, 4, 10, 7],
        [0, 8, 12, 2, 5, 1],
      ]}
      formatValue={(value) => `${value} đơn`}
      labels={uiLabels.vi.heatmap}
    />
  )
}
