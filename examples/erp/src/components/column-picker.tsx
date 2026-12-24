import { Columns3 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { testId, type TestIdProps } from "@/lib/test-id"

export interface ColumnPickerProps extends TestIdProps {
  /** The table's columns. The one that names the row and columns of buttons are always shown, so they are not listed. */
  columns: readonly { id: string; label: string; rowHeader?: boolean; hideLabel?: boolean }[]
  hidden: ReadonlySet<string>
  onChange: (hidden: ReadonlySet<string>) => void
  labels: { columns: string }
  className?: string
}

/** Chooses which columns a DataTable shows. Goes beside the filters; pass the same `hidden` to the table. */
export function ColumnPicker({ columns, hidden, onChange, labels, className, "data-testid": test = "column-picker" }: ColumnPickerProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="outline" data-testid={test} className={className}>
          <Columns3 aria-hidden data-icon="inline-start" />
          {labels.columns}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent data-testid={testId(test, "menu")} align="end" className="w-auto min-w-48">
        {columns
          .filter((column) => !column.rowHeader && !column.hideLabel)
          .map((column) => (
            <DropdownMenuCheckboxItem
              key={column.id}
              data-testid={testId(test, "option", column.id)}
              checked={!hidden.has(column.id)}
              // Stays open, because people change several at once.
              onSelect={(event) => event.preventDefault()}
              onCheckedChange={(on) => {
                const next = new Set(hidden)
                if (on) next.delete(column.id)
                else next.add(column.id)
                onChange(next)
              }}
            >
              {column.label}
            </DropdownMenuCheckboxItem>
          ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
