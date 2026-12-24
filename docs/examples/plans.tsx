import { PlanCard } from "@/components/plans"
import { Button } from "@/components/ui/button"

export default function Example() {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-2">
      <PlanCard name="Cơ bản" description="Cho nhóm nhỏ" price="490.000 VND" period="mỗi tháng" features={["5 người dùng", "1 chi nhánh"]} action={<Button data-testid="plan-choose-basic" variant="outline">Chọn gói Cơ bản</Button>} />
      <PlanCard
        name="Doanh nghiệp"
        description="Cho công ty nhiều chi nhánh"
        price="1.900.000 VND"
        period="mỗi tháng"
        badge="Phù hợp nhất"
        features={["50 người dùng", "Không giới hạn chi nhánh", "Duyệt nhiều cấp"]}
        action={<Button data-testid="plan-choose-business">Chọn gói Doanh nghiệp</Button>}
      />
    </div>
  )
}
