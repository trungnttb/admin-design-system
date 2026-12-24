import { ErrorPage } from "@/components/error-page"
import { Button } from "@/components/ui/button"
import { uiLabels } from "@/lib/labels"

export default function Example() {
  return (
    <ErrorPage kind="notFound" {...uiLabels.vi.notFound}>
      <Button data-testid="back-to-orders" variant="outline">Về danh sách đơn</Button>
    </ErrorPage>
  )
}
