import { PlanTable } from "@/components/plans"
import { Button } from "@/components/ui/button"

export default function Example() {
  return (
    <PlanTable
      label="So sánh các gói"
      plans={[
        { id: "basic", name: "Cơ bản", price: "490.000 VND", period: "mỗi tháng", action: <Button data-testid="plan-choose-basic" variant="outline">Chọn gói Cơ bản</Button> },
        { id: "business", name: "Doanh nghiệp", price: "1.900.000 VND", period: "mỗi tháng", badge: "Phù hợp nhất", action: <Button data-testid="plan-choose-business">Chọn gói Doanh nghiệp</Button> },
      ]}
      rows={[
        { label: "Người dùng", values: ["5", "50"] },
        { label: "Duyệt nhiều cấp", values: [false, true] },
      ]}
      labels={{ feature: "Tính năng", price: "Giá", included: "Có", notIncluded: "Không có", choose: "Chọn gói" }}
    />
  )
}
