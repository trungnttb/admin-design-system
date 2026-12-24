import { TagList } from "@/components/tag-list"
import { uiLabels } from "@/lib/labels"

export default function Example() {
  return (
    <TagList
      label="Nhóm hàng của Thép Minh Khoa"
      labels={uiLabels.vi.tagList}
      tags={["Thép tấm", "Thép hộp", "Inox", "Gia công cắt", "Vận chuyển"].map((label, index) => ({ id: `g${index + 1}`, label }))}
    />
  )
}
