import { Search } from "lucide-react"
import type { ReactNode } from "react"
import { Link } from "react-router"

import { Input } from "@/components/ui/input"

export const renderLink = ({
  href,
  ...rest
}: {
  href: string
  children: ReactNode
  className?: string
  "data-testid"?: string
}) => <Link to={href} {...rest} />

export function SearchBox({
  label,
  value,
  onChange,
  className = "w-full sm:w-80",
  "data-testid": testId,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  className?: string
  "data-testid": string
}) {
  return (
    <div className={`relative ${className}`}>
      <Search
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        data-testid={testId}
        type="search"
        className="pl-8"
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  )
}
