import { lazy, Suspense, useState } from "react"

import { ChartCardSkeleton, LoadingGroup } from "@/components/skeletons"
import { Button } from "@/components/ui/button"

// The chart and its library are downloaded when the chart is first shown. The pause is here only so that you can see the skeleton.
const OrdersChart = lazy(async () => {
  await new Promise((resolve) => setTimeout(resolve, 1500))
  return import("./charts-trend")
})

export default function Example() {
  const [shown, setShown] = useState(false)
  return (
    <div className="grid w-full gap-4">
      <Button data-testid="chart-show" variant="outline" className="justify-self-start" aria-disabled={shown} onClick={() => setShown(true)}>
        Xem biểu đồ
      </Button>
      {shown && (
        <Suspense
          fallback={
            <LoadingGroup label="Đang tải biểu đồ">
              <ChartCardSkeleton />
            </LoadingGroup>
          }
        >
          <OrdersChart />
        </Suspense>
      )}
    </div>
  )
}
