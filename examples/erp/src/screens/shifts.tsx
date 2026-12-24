import { Callout } from "@/components/callout"
import { DetailList, DetailPanel } from "@/components/detail-panel"
import { Item, ItemList } from "@/components/item-list"
import { PageHeader } from "@/components/page-header"
import { PeriodStepper } from "@/components/period-stepper"
import { PersonAvatar } from "@/components/person"
import { SegmentedControl } from "@/components/segmented-control"
import { WeekSchedule } from "@/components/week-schedule"
import { addIsoDays } from "@/lib/calendar-model"
import { isIsoDate } from "@/lib/form-values"
import { useFilters } from "@/lib/use-filters"

import { useApp, useText } from "@/app/context"
import { shellText } from "@/app/shell-text"
import { TODAY } from "./data/figures"
import {
  membersOf,
  mondayOf,
  PRESENCE,
  shiftsOf,
  SLOT_HOURS,
  SLOTS,
  workDays,
  type Shift,
} from "./data/shifts"
import { useAppData } from "./state"
import { stockText } from "./text/stock"

const TONES = {
  present: "success",
  late: "warning",
  absent: "danger",
} as const

export function ShiftsPage() {
  const t = useText(stockText)
  const { pages } = useText(shellText)
  const { ui, format } = useApp()
  const filters = useFilters()
  const asked = filters.text("week")
  const thisWeek = mondayOf(TODAY)
  const monday = isIsoDate(asked) ? mondayOf(asked) : thisWeek
  const days = workDays(monday)
  const shifts = shiftsOf(monday)
  const viewed = shifts.find((shift) => shift.id === filters.text("view"))
  const written = (day: string) => ({
    day: format.day(day),
    date: format.date(day),
  })
  const week = t.week(written(days[0]), written(days[days.length - 1]))
  const show = (day: string) =>
    filters.set({ week: day === thisWeek ? null : day, view: null })
  const weekday = new Intl.DateTimeFormat(format.intl, {
    weekday: "short",
    timeZone: "UTC",
  })
  const titleOf = (shift: Shift) =>
    shift.state === "special" ? t.maintenance : t.team(shift.team)

  return (
    <div className="grid gap-5 [&>*]:min-w-0">
      <PageHeader title={pages["/shifts"]} description={t.shiftsHint} />
      <PeriodStepper
        data-testid="shifts-week"
        text={week}
        onPrevious={() => show(addIsoDays(monday, -7))}
        onNext={() => show(addIsoDays(monday, 7))}
        onToday={monday === thisWeek ? undefined : () => show(thisWeek)}
        labels={ui.weekStepper}
      />
      <WeekSchedule
        data-testid="shifts"
        label={t.schedule(week)}
        days={days.map((day) => ({
          id: day,
          label: weekday.format(new Date(day)),
          note: format.day(day),
          today: day === TODAY,
        }))}
        slots={SLOTS.map((slot) => ({ id: slot, label: SLOT_HOURS[slot] }))}
        entries={shifts.map((shift) => ({
          id: shift.id,
          day: shift.day,
          slot: shift.slot,
          title: titleOf(shift),
          description: shift.state === "special" ? undefined : t.machine,
          state: shift.state,
        }))}
        onOpen={(id) => filters.set({ view: id })}
        labels={ui.weekSchedule}
      />
      <DetailPanel
        data-testid="shift"
        open={viewed !== undefined}
        onClose={() => filters.set({ view: null })}
        title={viewed ? titleOf(viewed) : ""}
        description={
          viewed ? `${t.slots[viewed.slot]}, ${format.date(viewed.day)}` : ""
        }
        labels={ui.detailPanel}
      >
        {viewed && (
          <>
            <DetailList
              data-testid="shift-details"
              items={[
                {
                  id: "slot",
                  label: t.slot,
                  value: `${t.slots[viewed.slot]}, ${SLOT_HOURS[viewed.slot]}`,
                },
                { id: "place", label: t.place, value: t.machine },
              ]}
            />
            {viewed.state === "cancelled" ? (
              <Callout data-testid="shift-cancelled" title={t.cancelledTitle}>
                {t.cancelledBody}
              </Callout>
            ) : (
              viewed.state !== "special" && <Attendance shift={viewed} />
            )}
          </>
        )}
      </DetailPanel>
    </div>
  )
}

function Attendance({ shift }: { shift: Shift }) {
  const t = useText(stockText)
  const { users, attendance, setAttendance } = useAppData()
  const people = membersOf(shift.team, users)
  const keyOf = (id: string) => `${shift.id}/${id}`
  const done = people.filter((person) => attendance[keyOf(person.id)]).length
  return (
    <section className="grid gap-3">
      <div>
        <h3 className="font-medium">{t.attendance}</h3>
        <p aria-live="polite" className="text-sm text-muted-foreground">
          {t.counted(done, people.length)}
        </p>
      </div>
      <ItemList data-testid="attendance" label={t.attendance}>
        {people.map((person) => (
          <Item
            key={person.id}
            data-testid={`attendance-${person.id}`}
            leading={<PersonAvatar name={person.name} />}
            title={person.name}
          >
            <SegmentedControl
              data-testid={`attendance-choice-${person.id}`}
              size="sm"
              label={t.attendanceOf(person.name)}
              options={PRESENCE.map((name) => ({
                value: name,
                label: t.presence[name],
                tone: TONES[name],
              }))}
              value={attendance[keyOf(person.id)] ?? null}
              onChange={(value) =>
                setAttendance((all) => ({ ...all, [keyOf(person.id)]: value }))
              }
            />
          </Item>
        ))}
      </ItemList>
    </section>
  )
}
