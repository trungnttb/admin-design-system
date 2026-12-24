import { FilePlus, PackageCheck, Truck, UserPlus } from "lucide-react"

import { ActionTile } from "@/components/action-tile"
import { notify } from "@/lib/notify"

const ACTIONS = [
  { icon: FilePlus, title: "Tạo đơn mua hàng", description: "Gửi duyệt trong ngày" },
  { icon: PackageCheck, title: "Nhập kho", description: "Quét phiếu giao hàng" },
  { icon: Truck, title: "Theo dõi giao hàng", description: "3 chuyến đang đi" },
  { icon: UserPlus, title: "Thêm nhà cung cấp", description: "Cần mã số thuế" },
]

export default function Example() {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-2">
      {ACTIONS.map((action) => (
        <ActionTile key={action.title} {...action} onClick={() => notify.info(action.title)} />
      ))}
    </div>
  )
}
