import { CopyButton } from "@/components/copy-button"
import { uiLabels } from "@/lib/labels"
import { notify } from "@/lib/notify"

export default function Example() {
  return (
    <p className="flex items-center gap-1 font-medium">
      PO-1042
      <CopyButton label="Mã đơn PO-1042" value="PO-1042" onError={() => notify.error("Trình duyệt không cho sao chép. Hãy bôi đen mã đơn để sao chép.")} labels={uiLabels.vi.copyButton} />
    </p>
  )
}
