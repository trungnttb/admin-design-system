import { zodResolver } from "@hookform/resolvers/zod"
import { Plus, Trash2 } from "lucide-react"
import { useMemo, useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { DateInput } from "@/components/date-input"
import { DetailPanel } from "@/components/detail-panel"
import { FacetFilter } from "@/components/facet-filter"
import { FormDialog } from "@/components/form-dialog"
import { FormField } from "@/components/form-field"
import { FormGrid } from "@/components/form-layout"
import { EventList, MonthCalendar } from "@/components/month-calendar"
import { PageHeader } from "@/components/page-header"
import { PeriodStepper } from "@/components/period-stepper"
import { SegmentedControl } from "@/components/segmented-control"
import { SelectInput } from "@/components/select-input"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { addMonths, byTime } from "@/lib/calendar-model"
import { requiredDate, requiredText } from "@/lib/form-schema"
import { monthCaption } from "@/lib/form-values"
import { notify } from "@/lib/notify"

import { useApp, useText } from "@/app/context"
import { TODAY } from "./data/figures"
import {
  CALENDARS,
  colorOfKind,
  type CalendarKind,
  type SampleEvent,
} from "./data/work"
import { useAppData } from "./state"
import { shellText } from "@/app/shell-text"
import { workText } from "./text/work"

export function CalendarPage() {
  const t = useText(workText)
  const { pages } = useText(shellText)
  const { ui, format } = useApp()
  const { events, setEvents } = useAppData()
  const [month, setMonth] = useState(TODAY.slice(0, 7))
  const [view, setView] = useState<"month" | "list">("month")
  const [kinds, setKinds] = useState<string[]>([])
  const [day, setDay] = useState<string | null>(null)
  const [form, setForm] = useState<{
    open: boolean
    id?: string
    date: string
  }>({ open: false, date: TODAY })

  const shown = events
    .filter((event) => kinds.length === 0 || kinds.includes(event.kind))
    .toSorted(byTime)
  const caption = monthCaption(new Date(`${month}-01T00:00:00`), format.intl)
  const inMonth = shown.filter((event) => event.date.startsWith(month))
  const edit = (id: string) => setForm({ open: true, id, date: TODAY })
  const editing = events.find((event) => event.id === form.id)

  return (
    <div className="grid gap-5 [&>*]:min-w-0">
      <PageHeader
        title={pages["/calendar"]}
        description={t.calendarHint(inMonth.length)}
        actions={
          <Button
            data-testid="event-add"
            onClick={() =>
              setForm({
                open: true,
                date: month === TODAY.slice(0, 7) ? TODAY : `${month}-01`,
              })
            }
          >
            <Plus aria-hidden data-icon="inline-start" />
            {t.addEvent}
          </Button>
        }
      />
      <div className="flex flex-wrap items-center gap-2">
        <PeriodStepper
          data-testid="calendar-month"
          className="mr-auto"
          text={caption}
          onPrevious={() => setMonth(addMonths(month, -1))}
          onNext={() => setMonth(addMonths(month, 1))}
          onToday={
            month === TODAY.slice(0, 7)
              ? undefined
              : () => setMonth(TODAY.slice(0, 7))
          }
          labels={ui.monthStepper}
        />
        <FacetFilter
          data-testid="filter-calendars"
          label={t.calendars}
          options={CALENDARS.map((kind) => ({
            value: kind,
            label: t.calendarNames[kind],
          }))}
          value={kinds}
          onChange={setKinds}
          labels={ui.facetFilter}
        />
        <SegmentedControl
          data-testid="calendar-view"
          label={t.viewAs}
          options={[
            { value: "month", label: t.month },
            { value: "list", label: t.list },
          ]}
          value={view}
          onChange={setView}
        />
      </div>
      <h2 className="sr-only">{caption}</h2>
      {view === "month" ? (
        <MonthCalendar
          label={pages["/calendar"]}
          month={month}
          events={shown}
          today={TODAY}
          locale={format.intl}
          onOpenEvent={edit}
          onAdd={(date) => setForm({ open: true, date })}
          onShowDay={setDay}
          labels={ui.calendar}
        />
      ) : (
        <EventList
          label={pages["/calendar"]}
          events={inMonth}
          locale={format.intl}
          onOpenEvent={edit}
          empty={ui.calendar.empty}
        />
      )}
      <ul
        aria-label={t.calendars}
        className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground"
      >
        {CALENDARS.map((kind) => (
          <li key={kind} className="flex items-center gap-2">
            <span
              aria-hidden
              className="size-2.5 rounded-[2px]"
              style={{ background: `var(--series-${colorOfKind(kind)})` }}
            />
            {t.calendarNames[kind]}
          </li>
        ))}
      </ul>
      <DetailPanel
        data-testid="calendar-day"
        open={day !== null}
        onClose={() => setDay(null)}
        title={day ? t.dayTitle(format.date(day)) : ""}
        description={pages["/calendar"]}
        labels={ui.detailPanel}
      >
        <EventList
          label={pages["/calendar"]}
          events={shown.filter((event) => event.date === day)}
          locale={format.intl}
          onOpenEvent={edit}
          empty={t.noEvents}
        />
      </DetailPanel>
      <EventForm
        open={form.open}
        event={editing}
        date={form.date}
        onClose={() => setForm((current) => ({ ...current, open: false }))}
        onSave={({ time, ...values }) => {
          const next = {
            ...values,
            time: time || undefined,
            color: colorOfKind(values.kind),
          }
          setEvents((all) =>
            form.id
              ? all.map((event) =>
                  event.id === form.id ? { ...next, id: event.id } : event
                )
              : [...all, { ...next, id: `E${Date.now()}` }]
          )
          setMonth(values.date.slice(0, 7))
        }}
        onRemove={(event) => {
          const before = events
          setEvents(events.filter((item) => item.id !== event.id))
          notify.success(t.removedEvent(event.title), {
            label: t.undo,
            onClick: () => setEvents(before),
          })
        }}
      />
    </div>
  )
}

interface EventValues {
  title: string
  date: string
  time: string
  kind: CalendarKind
}

function EventForm({
  open,
  event,
  date,
  onClose,
  onSave,
  onRemove,
}: {
  open: boolean
  event?: SampleEvent
  date: string
  onClose: () => void
  onSave: (values: EventValues) => void
  onRemove: (event: SampleEvent) => void
}) {
  const t = useText(workText)
  const { ui, format } = useApp()
  const schema = useMemo(
    () =>
      z.object({
        title: requiredText(t.eventTitleNeeded),
        date: requiredDate({ required: t.dateNeeded, invalid: t.dateNeeded }),
        time: z.string().regex(/^(([01]\d|2[0-3]):[0-5]\d)?$/, t.timeWrong),
        kind: z.enum(CALENDARS),
      }),
    [t]
  )
  const values = useMemo<EventValues>(
    () =>
      event
        ? {
            title: event.title,
            date: event.date,
            time: event.time ?? "",
            kind: event.kind,
          }
        : { title: "", date, time: "", kind: "meeting" },
    [event, date]
  )
  const { control, handleSubmit, reset, formState } = useForm<EventValues>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    values,
  })
  const close = () => {
    reset(values)
    onClose()
  }
  return (
    <FormDialog
      data-testid="event-form"
      open={open}
      title={event ? t.editEvent : t.addEvent}
      dirty={formState.isDirty}
      onClose={close}
      onSubmit={() =>
        void handleSubmit((output) => {
          onSave(output)
          close()
        })()
      }
      labels={{ ...ui.formDialog, submit: event ? t.save : t.addEvent }}
    >
      <FormGrid>
        <FormField
          control={control}
          name="title"
          label={t.eventTitle}
          className="sm:col-span-2"
        >
          {(props) => <Input {...props} />}
        </FormField>
        <FormField control={control} name="date" label={t.date}>
          {(props) => (
            <DateInput
              {...props}
              locale={format.intl}
              calendarLocale={format.calendarLocale}
              labels={ui.dateInput}
            />
          )}
        </FormField>
        <FormField
          control={control}
          name="time"
          label={t.time}
          note={ui.optional}
          hint={t.timeHint}
        >
          {(props) => <Input {...props} type="time" />}
        </FormField>
        <FormField control={control} name="kind" label={t.calendars}>
          {(props) => (
            <SelectInput
              {...props}
              options={CALENDARS.map((kind) => ({
                value: kind,
                label: t.calendarNames[kind],
              }))}
            />
          )}
        </FormField>
      </FormGrid>
      {event && (
        <Button
          data-testid="event-remove"
          type="button"
          variant="ghost"
          className="mt-5 -ml-2.5 text-danger"
          onClick={() => {
            onRemove(event)
            close()
          }}
        >
          <Trash2 aria-hidden data-icon="inline-start" />
          {t.remove}
        </Button>
      )}
    </FormDialog>
  )
}
