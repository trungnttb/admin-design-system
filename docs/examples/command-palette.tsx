import { FileText, LayoutDashboard } from "lucide-react"

import { CommandPalette } from "@/components/command-palette"
import { uiLabels } from "@/lib/labels"
import { notify } from "@/lib/notify"

export default function Example() {
  const open = (name: string) => notify.info(`Mở ${name}`)
  return (
    <CommandPalette
      labels={uiLabels.vi.commandPalette}
      groups={[
        {
          label: "Trang",
          items: [
            { id: "home", label: "Tổng quan", icon: LayoutDashboard, onSelect: () => open("Tổng quan") },
            { id: "orders", label: "Đơn mua hàng", icon: FileText, onSelect: () => open("Đơn mua hàng") },
          ],
        },
        { label: "Đơn", items: [{ id: "po-1042", label: "Thép Minh Khoa", hint: "PO-1042", searchOnly: true, onSelect: () => open("PO-1042") }] },
      ]}
    />
  )
}
