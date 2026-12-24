import type { TestIdProps } from "@/lib/test-id"

/** The shape of a number's recent past, beside that number. No axes: the exact values live elsewhere. */
export function Sparkline({ values, className, "data-testid": test = "sparkline" }: { values: number[]; className?: string } & TestIdProps) {
  if (values.length < 2) return null
  const min = Math.min(...values)
  const span = Math.max(...values) - min || 1
  const points = values.map((value, index) => `${(index / (values.length - 1)) * 96 + 2},${22 - ((value - min) / span) * 20}`)
  return (
    <svg aria-hidden data-testid={test} viewBox="0 0 100 24" preserveAspectRatio="none" className={className ?? "h-6 w-24"}>
      <polyline points={points.join(" ")} fill="none" stroke="var(--chart-1)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}
