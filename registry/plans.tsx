import { Check, Minus } from "lucide-react"
import type { ReactNode } from "react"

import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export interface PlanCardProps extends TestIdProps {
  name: string
  description?: string
  /** Formatted, with its currency. */
  price: string
  /** "mỗi tháng" */
  period?: string
  features: string[]
  /** Marks the one plan to recommend: "Phù hợp nhất". */
  badge?: string
  /** One button. The recommended plan has the primary one. */
  action: ReactNode
  className?: string
}

export function PlanCard({ name, description, price, period, features, badge, action, className, "data-testid": test = "plan-card" }: PlanCardProps) {
  return (
    <section aria-label={name} data-testid={test} className={cn("flex flex-col gap-5 rounded-xl border bg-card p-6 text-card-foreground", badge && "border-primary ring-1 ring-primary", className)}>
      <div className="grid gap-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">{name}</h2>
          {badge && <span className="rounded-md bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">{badge}</span>}
        </div>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      <p className="flex flex-wrap items-baseline gap-x-2">
        <span className="text-3xl font-semibold tracking-tight tabular-nums">{price}</span>
        {period && <span className="text-sm text-muted-foreground">{period}</span>}
      </p>
      <FeatureList data-testid={testId(test, "features")} features={features} />
      <div className="mt-auto grid">{action}</div>
    </section>
  )
}

export function FeatureList({ features, className, "data-testid": test = "feature-list" }: { features: string[]; className?: string } & TestIdProps) {
  return (
    <ul data-testid={test} className={cn("grid gap-2 text-sm", className)}>
      {features.map((feature) => (
        <li key={feature} className="flex gap-2">
          <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
          {feature}
        </li>
      ))}
    </ul>
  )
}

export interface PlanTableProps extends TestIdProps {
  label: string
  plans: { id: string; name: string; price: string; period?: string; badge?: string; action: ReactNode }[]
  /** One value per plan, in the same order. True and false become a tick and a dash. */
  rows: { label: string; values: (string | boolean)[] }[]
  labels: { feature: string; price: string; included: string; notIncluded: string; choose: string }
  className?: string
}

/** For comparing plans feature by feature. */
export function PlanTable({ label, plans, rows, labels, className, "data-testid": test = "plan-table" }: PlanTableProps) {
  const cell = "border-t px-4 py-3 text-center"
  return (
    <div data-testid={test} role="region" aria-label={label} tabIndex={0} className={cn("relative overflow-x-auto rounded-xl border bg-card text-card-foreground focus-visible:outline-2 focus-visible:outline-ring", className)}>
      <table aria-label={label} className="w-full min-w-160 text-sm">
        <thead>
          <tr>
            <th scope="col" className="px-4 py-4 text-left font-medium text-muted-foreground">
              {labels.feature}
            </th>
            {plans.map((plan) => (
              <th key={plan.id} scope="col" data-testid={testId(test, "plan", plan.id)} className="px-4 py-4 text-base font-semibold">
                {plan.name}
                {plan.badge && <span className="ml-2 rounded-md bg-primary px-2 py-0.5 align-middle text-xs font-medium text-primary-foreground">{plan.badge}</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row" className="border-t px-4 py-3 text-left font-medium">
              {labels.price}
            </th>
            {plans.map((plan) => (
              <td key={plan.id} className={cell}>
                <span className="text-lg font-semibold tabular-nums">{plan.price}</span> <span className="text-muted-foreground">{plan.period}</span>
              </td>
            ))}
          </tr>
          {rows.map((row) => (
            <tr key={row.label}>
              <th scope="row" className="border-t px-4 py-3 text-left font-medium">
                {row.label}
              </th>
              {row.values.map((value, index) => (
                <td key={plans[index].id} className={cell}>
                  {typeof value === "string" ? value : value ? <Check role="img" aria-label={labels.included} className="mx-auto size-4 text-primary" /> : <Minus role="img" aria-label={labels.notIncluded} className="mx-auto size-4 text-muted-foreground" />}
                </td>
              ))}
            </tr>
          ))}
          <tr>
            <th scope="row" className="border-t px-4 py-3">
              <span className="sr-only">{labels.choose}</span>
            </th>
            {plans.map((plan) => (
              <td key={plan.id} className={cell}>
                {plan.action}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  )
}
