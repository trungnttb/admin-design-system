import { ChartCard } from "@/components/charts"
import { LoadingGroup, SkeletonLine } from "@/components/skeletons"
import { Skeleton } from "@/components/ui/skeleton"

/** A contract card has a layout of its own, so it gets a skeleton of its own. */
function ContractSkeleton() {
  return (
    <div className="grid gap-3 rounded-xl border bg-card p-4 text-sm">
      <div className="flex items-center gap-3">
        <Skeleton className="size-10 rounded-full" />
        <div className="grid flex-1 gap-0.5">
          <div className="text-base">
            <SkeletonLine className="w-40" />
          </div>
          <SkeletonLine className="w-24" />
        </div>
      </div>
      <SkeletonLine className="w-full" />
      <SkeletonLine className="w-2/3" />
    </div>
  )
}

export default function Example() {
  return (
    <div className="grid w-full items-start gap-4 sm:grid-cols-2">
      <LoadingGroup label="Đang tải hợp đồng">
        <ContractSkeleton />
      </LoadingGroup>
      <ChartCard
        title="Tỷ trọng theo kênh"
        loading
        skeleton={
          <LoadingGroup label="Đang tải tỷ trọng" className="grid gap-3 text-sm">
            <Skeleton className="h-3 rounded-full" />
            <SkeletonLine className="w-1/2" />
            <SkeletonLine className="w-1/3" />
          </LoadingGroup>
        }
      >
        {null}
      </ChartCard>
    </div>
  )
}
