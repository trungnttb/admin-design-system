import { CircleCheck, Package } from "lucide-react"

import { MediaCard } from "@/components/media-card"
import { Meter } from "@/components/meter"
import { StatusBadge } from "@/components/status-badge"
import { Button } from "@/components/ui/button"

export default function Example() {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-2">
      <MediaCard
        icon={Package}
        title="Thép tấm SS400, dày 5 mm"
        description="Thép Minh Khoa"
        badge={
          <StatusBadge tone="success" icon={CircleCheck}>
            Còn hàng
          </StatusBadge>
        }
        href="#ss400"
        renderLink={({ href, ...rest }) => <a href={href} {...rest} />}
      >
        <Meter label="Tồn kho" value={120} max={200} text="120 / 200 tấm" />
      </MediaCard>
      <MediaCard icon={Package} title="Thùng carton 5 lớp" description="Bao bì Lộc Thịnh" actions={<Button data-testid="carton-reorder" variant="outline">Đặt thêm</Button>} />
    </div>
  )
}
