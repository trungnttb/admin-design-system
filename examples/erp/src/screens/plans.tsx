import { useState } from "react"

import { PageHeader } from "@/components/page-header"
import { FeatureList, PlanCard, PlanTable } from "@/components/plans"
import { SegmentedControl } from "@/components/segmented-control"
import { Button } from "@/components/ui/button"
import { notify } from "@/lib/notify"

import { useApp, useText } from "@/app/context"
import { accountText } from "./text/account"
import { shellText } from "@/app/shell-text"

const PLANS = [
  { id: "basic", price: 199_000 },
  { id: "team", price: 690_000 },
  { id: "company", price: 1_900_000 },
] as const
const BEST = "team"
/** Two months free. */
const MONTHS_PAID = 10
const FULL_PRICE = 890_000

function usePlans() {
  const t = useText(accountText)
  const { format } = useApp()
  const [yearly, setYearly] = useState(false)
  const button = (
    id: string,
    name: string,
    primary: boolean,
    label = t.choose(name)
  ) => (
    <Button
      data-testid={`plan-choose-${id}`}
      variant={primary ? "default" : "outline"}
      onClick={() => notify.info(t.chosen(name))}
    >
      {label}
    </Button>
  )
  return {
    t,
    button,
    price: (monthly: number) =>
      format.money(yearly ? monthly * MONTHS_PAID : monthly),
    period: yearly ? t.perYear : t.perMonth,
    toggle: (
      <div className="flex flex-wrap items-center gap-3">
        <SegmentedControl
          data-testid="plans-billing"
          label={t.billing}
          options={[
            { value: "monthly", label: t.monthly },
            { value: "yearly", label: t.yearly },
          ]}
          value={yearly ? "yearly" : "monthly"}
          onChange={(value) => setYearly(value === "yearly")}
        />
        <p className="text-sm text-muted-foreground">{t.yearlyHint}</p>
      </div>
    ),
  }
}

export function PlansPage() {
  const { t, button, price, period, toggle } = usePlans()
  const { pages } = useText(shellText)
  return (
    <div className="grid gap-5">
      <PageHeader title={pages["/plans"]} description={t.plansHint} />
      {toggle}
      <div className="grid gap-4 lg:grid-cols-3">
        {PLANS.map((plan) => {
          const { name, hint, features } = t.plans[plan.id]
          return (
            <PlanCard
              data-testid={`plan-${plan.id}`}
              key={plan.id}
              name={name}
              description={hint}
              price={price(plan.price)}
              period={period}
              features={features}
              badge={plan.id === BEST ? t.best : undefined}
              action={button(plan.id, name, plan.id === BEST)}
            />
          )
        })}
      </div>
    </div>
  )
}

export function ComparePlansPage() {
  const { t, button, price, period, toggle } = usePlans()
  const { pages } = useText(shellText)
  return (
    <div className="grid gap-5 [&>*]:min-w-0">
      <PageHeader title={pages["/plans/compare"]} description={t.plansHint} />
      {toggle}
      <PlanTable
        label={pages["/plans/compare"]}
        plans={PLANS.map((plan) => ({
          id: plan.id,
          name: t.plans[plan.id].name,
          price: price(plan.price),
          period,
          badge: plan.id === BEST ? t.best : undefined,
          action: button(plan.id, t.plans[plan.id].name, plan.id === BEST),
        }))}
        rows={[
          ...Object.values(t.compare).map(([label, ...values]) => ({
            label,
            values,
          })),
          { label: t.switches.roles, values: [false, true, true] },
          { label: t.switches.audit, values: [false, true, true] },
          { label: t.switches.sso, values: [false, false, true] },
          { label: t.switches.api, values: [false, false, true] },
        ]}
        labels={{
          feature: t.feature,
          price: t.price,
          included: t.included,
          notIncluded: t.notIncluded,
          choose: t.choosePlan,
        }}
      />
    </div>
  )
}

export function OnePlanPage() {
  const { t, button, price, period, toggle } = usePlans()
  return (
    <div className="grid gap-5">
      <PageHeader title={t.onePlan} description={t.onePlanHint} />
      {toggle}
      <section className="grid max-w-3xl items-center gap-6 rounded-xl border bg-card p-6 text-card-foreground sm:grid-cols-2">
        <FeatureList features={t.onePlanFeatures} />
        <div className="grid justify-items-start gap-4">
          <p className="grid">
            <span className="text-3xl font-semibold tracking-tight tabular-nums">
              {price(FULL_PRICE)}
            </span>
            <span className="text-sm text-muted-foreground">{period}</span>
          </p>
          {button("single", t.onePlan, true, t.start)}
        </div>
      </section>
    </div>
  )
}
