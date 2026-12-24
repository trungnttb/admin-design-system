import type { StatusTone } from "@/components/status-badge"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export interface Tag {
  id: string
  label: string
  tone?: StatusTone
}

const TONES: Record<StatusTone, string> = {
  neutral: "bg-neutral-soft text-neutral",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
}
const CHIP = "inline-flex max-w-48 items-center rounded-md px-2 py-0.5 text-[0.8125rem] font-medium"

export interface TagListProps extends TestIdProps {
  /** What the tags are, for screen readers: "Nhóm hàng của Thép Minh Khoa". */
  label: string
  tags: Tag[]
  /** How many to show. The rest open from a button that counts them. */
  max?: number
  labels: { more: (count: number) => string }
  className?: string
}

/** Several short values in one place, such as a cell of a table, without making the row taller. */
export function TagList({ label, tags, max = 2, labels, className, "data-testid": test = "tag-list" }: TagListProps) {
  // "+1" would take the place of the very tag it hides.
  const shown = tags.length <= max + 1 ? tags : tags.slice(0, max)
  const rest = tags.slice(shown.length)
  const chip = (tag: Tag) => (
    <li key={tag.id} data-testid={testId(test, "tag", tag.id)} title={tag.label} className={cn(CHIP, TONES[tag.tone ?? "neutral"])}>
      <span className="truncate">{tag.label}</span>
    </li>
  )
  return (
    <div data-testid={test} className={cn("flex items-center gap-1", className)}>
      <ul aria-label={label} className="flex min-w-0 items-center gap-1">
        {shown.map(chip)}
      </ul>
      {rest.length > 0 && (
        <Popover>
          <PopoverTrigger data-testid={testId(test, "more")} aria-label={`+${rest.length}, ${labels.more(rest.length)}`} className="min-h-6 shrink-0 rounded-md border px-1.5 text-[0.8125rem] font-medium tabular-nums hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring">
            +{rest.length}
          </PopoverTrigger>
          <PopoverContent data-testid={testId(test, "menu")} aria-label={label} align="start" className="w-auto max-w-72 p-3">
            <ul aria-label={label} className="flex flex-wrap gap-1">
              {rest.map(chip)}
            </ul>
          </PopoverContent>
        </Popover>
      )}
    </div>
  )
}
