import { ChartCardSkeleton, ChatSkeleton, DetailListSkeleton, FormSkeleton, HeatmapSkeleton, ItemListSkeleton, LoadingGroup, MediaCardSkeleton, MeterSkeleton, StatCardSkeleton, TableSkeleton, TimelineSkeleton, TreeSkeleton, WeekScheduleSkeleton } from "@/components/skeletons"

const panel = "rounded-xl border bg-card p-4"

export default function Example() {
  return (
    <div className="w-full">
      <LoadingGroup label="Đang tải trang tổng quan" className="grid items-start gap-4 sm:grid-cols-2 [&>*]:min-w-0">
        <StatCardSkeleton />
        <StatCardSkeleton />
        <ChartCardSkeleton description className="sm:col-span-2" />
        <TableSkeleton rows={3} className="sm:col-span-2" />
        <ItemListSkeleton rows={3} className={panel} />
        <TimelineSkeleton className={panel} />
        <DetailListSkeleton className={panel} />
        <MediaCardSkeleton />
        <MeterSkeleton rows={4} className={panel} />
        <TreeSkeleton className={panel} />
        <HeatmapSkeleton className={`${panel} sm:col-span-2`} />
        <WeekScheduleSkeleton slots={2} className="sm:col-span-2" />
        <ChatSkeleton className="rounded-xl border bg-card sm:col-span-2" />
        <FormSkeleton className={`${panel} sm:col-span-2`} />
      </LoadingGroup>
    </div>
  )
}
