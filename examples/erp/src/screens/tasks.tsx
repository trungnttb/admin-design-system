import { zodResolver } from "@hookform/resolvers/zod"
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CircleCheck,
  CircleDashed,
  CircleDot,
  Clock,
  Ellipsis,
  ListChecks,
  Loader,
  Percent,
  Pencil,
  Plus,
  Trash2,
  type LucideIcon,
} from "lucide-react"
import { useMemo, useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { ColumnPicker } from "@/components/column-picker"
import { DataTable, type DataTableColumn } from "@/components/data-table"
import { DateInput } from "@/components/date-input"
import { FacetFilter } from "@/components/facet-filter"
import { FilterBar } from "@/components/filter-bar"
import { FormDialog } from "@/components/form-dialog"
import { FormField } from "@/components/form-field"
import { FormGrid } from "@/components/form-layout"
import { Kanban } from "@/components/kanban"
import { PageHeader } from "@/components/page-header"
import { EmptyState } from "@/components/page-states"
import { PersonAvatar } from "@/components/person"
import { SelectInput } from "@/components/select-input"
import { StatCard } from "@/components/stat-card"
import { StatusBadge, type StatusTone } from "@/components/status-badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { useHiddenColumns } from "@/hooks/use-hidden-columns"
import { requiredDate, requiredText } from "@/lib/form-schema"
import { foldText } from "@/lib/form-values"
import { notify } from "@/lib/notify"

import { useApp, useText } from "@/app/context"
import { TODAY } from "./data/figures"
import { PEOPLE } from "./data/people"
import { PRIORITIES, TASK_KINDS, TASK_STATES, type Task } from "./data/work"
import { SearchBox } from "./parts"
import { useAppData } from "./state"
import { shellText } from "@/app/shell-text"
import { workText } from "./text/work"
import { PAGE_SIZES, useFilters } from "@/lib/use-filters"

const STATE_LOOK: Record<
  Task["state"],
  { icon: LucideIcon; tone: StatusTone }
> = {
  backlog: { icon: CircleDashed, tone: "neutral" },
  todo: { icon: CircleDot, tone: "neutral" },
  doing: { icon: Loader, tone: "warning" },
  done: { icon: CircleCheck, tone: "success" },
}
const PRIORITY_ICON: Record<Task["priority"], LucideIcon> = {
  high: ArrowUp,
  medium: ArrowRight,
  low: ArrowDown,
}

const isLate = (task: Task) => task.state !== "done" && task.due < TODAY

function PriorityLabel({ priority }: { priority: Task["priority"] }) {
  const t = useText(workText)
  const Icon = PRIORITY_ICON[priority]
  return (
    <span className="inline-flex items-center gap-1.5">
      <Icon aria-hidden className="size-3.5 text-muted-foreground" />
      {t.priorities[priority]}
    </span>
  )
}

function Due({ task }: { task: Task }) {
  const t = useText(workText)
  const { format } = useApp()
  return (
    <span
      className={
        isLate(task) ? "font-medium text-danger tabular-nums" : "tabular-nums"
      }
    >
      {format.day(task.due)}
      {isLate(task) && ` · ${t.overdue}`}
    </span>
  )
}

/** Adding, changing and removing tasks, the same for the list and the board. */
function useTaskForm() {
  const t = useText(workText)
  const { tasks, setTasks } = useAppData()
  const [form, setForm] = useState<{
    open: boolean
    id?: string
    state: Task["state"]
  }>({ open: false, state: "todo" })
  const change = (id: string, changes: Partial<Task>) =>
    setTasks((all) =>
      all.map((task) => (task.id === id ? { ...task, ...changes } : task))
    )
  function remove(task: Task) {
    const before = tasks
    setTasks(tasks.filter((item) => item.id !== task.id))
    notify.success(t.removed(task.title), {
      label: t.undo,
      onClick: () => setTasks(before),
    })
  }
  const dialog = (
    <TaskForm
      open={form.open}
      state={form.state}
      task={tasks.find((task) => task.id === form.id)}
      onClose={() => setForm((current) => ({ ...current, open: false }))}
      onSave={(values) => {
        if (form.id) change(form.id, values)
        else
          setTasks((all) => [
            {
              ...values,
              id: `CV-${Math.max(300, ...all.map((task) => Number(task.id.slice(3)))) + 1}`,
            },
            ...all,
          ])
      }}
    />
  )
  return {
    change,
    remove,
    dialog,
    add: (state: Task["state"] = "todo") => setForm({ open: true, state }),
    edit: (id: string) => setForm({ open: true, id, state: "todo" }),
  }
}

type TaskValues = Omit<Task, "id">

function TaskForm({
  open,
  task,
  state,
  onClose,
  onSave,
}: {
  open: boolean
  task?: Task
  state: Task["state"]
  onClose: () => void
  onSave: (values: TaskValues) => void
}) {
  const t = useText(workText)
  const { ui, format } = useApp()
  const schema = useMemo(
    () =>
      z.object({
        title: requiredText(t.titleNeeded),
        kind: z.enum(TASK_KINDS),
        state: z.enum(TASK_STATES),
        priority: z.enum(PRIORITIES),
        owner: z.string(),
        due: requiredDate({ required: t.dateNeeded, invalid: t.dateNeeded }),
      }),
    [t]
  )
  const values = useMemo<TaskValues>(
    () =>
      task ?? {
        title: "",
        kind: "feature",
        state,
        priority: "medium",
        owner: PEOPLE[0],
        due: TODAY,
      },
    [task, state]
  )
  const { control, handleSubmit, reset, formState } = useForm<TaskValues>({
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
      data-testid="task-form"
      open={open}
      title={task ? t.editTask : t.addTask}
      description={task?.id}
      dirty={formState.isDirty}
      onClose={close}
      onSubmit={() =>
        void handleSubmit((output) => {
          onSave(output)
          close()
        })()
      }
      labels={{ ...ui.formDialog, submit: task ? t.save : t.addTask }}
    >
      <FormGrid>
        <FormField
          control={control}
          name="title"
          label={t.title}
          className="sm:col-span-2"
        >
          {(props) => <Input {...props} />}
        </FormField>
        <FormField control={control} name="state" label={t.state}>
          {(props) => (
            <SelectInput
              {...props}
              options={TASK_STATES.map((name) => ({
                value: name,
                label: t.states[name],
              }))}
            />
          )}
        </FormField>
        <FormField control={control} name="priority" label={t.priority}>
          {(props) => (
            <SelectInput
              {...props}
              options={PRIORITIES.map((name) => ({
                value: name,
                label: t.priorities[name],
              }))}
            />
          )}
        </FormField>
        <FormField control={control} name="kind" label={t.kind}>
          {(props) => (
            <SelectInput
              {...props}
              options={TASK_KINDS.map((name) => ({
                value: name,
                label: t.kinds[name],
              }))}
            />
          )}
        </FormField>
        <FormField control={control} name="owner" label={t.owner}>
          {(props) => (
            <SelectInput
              {...props}
              options={PEOPLE.map((name) => ({ value: name, label: name }))}
            />
          )}
        </FormField>
        <FormField control={control} name="due" label={t.due}>
          {(props) => (
            <DateInput
              {...props}
              locale={format.intl}
              calendarLocale={format.calendarLocale}
              labels={ui.dateInput}
            />
          )}
        </FormField>
      </FormGrid>
    </FormDialog>
  )
}

export function TasksPage() {
  const t = useText(workText)
  const { pages } = useText(shellText)
  const { ui, format } = useApp()
  const { tasks } = useAppData()
  const form = useTaskForm()
  const filters = useFilters()
  const [hidden, setHidden] = useHiddenColumns("erp.tasks.columns", ["kind"])
  const query = filters.text("q")
  const states = filters.list("state")
  const priorities = filters.list("priority")
  const rows = tasks.filter(
    (task) =>
      (states.length === 0 || states.includes(task.state)) &&
      (priorities.length === 0 || priorities.includes(task.priority)) &&
      foldText(`${task.id} ${task.title}`).includes(foldText(query.trim()))
  )
  const count = (state: Task["state"]) =>
    tasks.filter((task) => task.state === state).length
  const open = tasks.length - count("done")

  const columns: DataTableColumn<Task>[] = [
    {
      id: "id",
      label: t.code,
      compare: (a, b) => a.id.localeCompare(b.id),
      cell: (task) => (
        <span className="text-muted-foreground tabular-nums">{task.id}</span>
      ),
    },
    {
      id: "title",
      label: t.title,
      rowHeader: true,
      compare: (a, b) => a.title.localeCompare(b.title, "vi"),
      cell: (task) => task.title,
    },
    { id: "kind", label: t.kind, cell: (task) => t.kinds[task.kind] },
    {
      id: "state",
      label: t.state,
      compare: (a, b) =>
        TASK_STATES.indexOf(a.state) - TASK_STATES.indexOf(b.state),
      cell: (task) => (
        <StatusBadge {...STATE_LOOK[task.state]}>
          {t.states[task.state]}
        </StatusBadge>
      ),
    },
    {
      id: "priority",
      label: t.priority,
      compare: (a, b) =>
        PRIORITIES.indexOf(a.priority) - PRIORITIES.indexOf(b.priority),
      cell: (task) => <PriorityLabel priority={task.priority} />,
    },
    {
      id: "owner",
      label: t.owner,
      compare: (a, b) => a.owner.localeCompare(b.owner, "vi"),
      cell: (task) => task.owner,
    },
    {
      id: "due",
      label: t.due,
      compare: (a, b) => a.due.localeCompare(b.due),
      cell: (task) => <Due task={task} />,
    },
    {
      id: "actions",
      label: t.actions,
      hideLabel: true,
      align: "right",
      cell: (task) => (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                data-testid={`tasks-actions-${task.id}`}
                variant="ghost"
                size="icon-sm"
                aria-label={t.actionsFor(task.title)}
              />
            }
          >
            <Ellipsis aria-hidden />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-auto min-w-44">
            {task.state !== "done" && (
              <DropdownMenuItem
                data-testid={`tasks-finish-${task.id}`}
                onClick={() => {
                  form.change(task.id, { state: "done" })
                  notify.success(t.finishedOne(task.title), {
                    label: t.undo,
                    onClick: () => form.change(task.id, { state: task.state }),
                  })
                }}
              >
                <CircleCheck aria-hidden />
                {t.finish}
              </DropdownMenuItem>
            )}
            <DropdownMenuItem
              data-testid={`tasks-edit-${task.id}`}
              onClick={() => form.edit(task.id)}
            >
              <Pencil aria-hidden />
              {t.edit}
            </DropdownMenuItem>
            <DropdownMenuItem
              data-testid={`tasks-remove-${task.id}`}
              onClick={() => form.remove(task)}
            >
              <Trash2 aria-hidden />
              {t.remove}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ]

  const clear = () => filters.set({ q: null, state: null, priority: null })
  return (
    <div className="grid gap-5 [&>*]:min-w-0">
      <PageHeader
        title={pages["/tasks"]}
        description={t.tasksHint(open)}
        actions={
          <Button data-testid="task-add" onClick={() => form.add()}>
            <Plus aria-hidden data-icon="inline-start" />
            {t.addTask}
          </Button>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          data-testid="stat-todo"
          icon={ListChecks}
          label={t.states.todo}
          value={format.number(count("todo"))}
        />
        <StatCard
          data-testid="stat-doing"
          icon={Loader}
          label={t.states.doing}
          value={format.number(count("doing"))}
        />
        <StatCard
          data-testid="stat-overdue"
          icon={Clock}
          label={t.overdue}
          value={format.number(tasks.filter(isLate).length)}
        />
        <StatCard
          data-testid="stat-finished"
          icon={Percent}
          label={t.finished}
          value={format.percent(
            tasks.length ? count("done") / tasks.length : 0
          )}
        />
      </div>
      <FilterBar
        active={[
          ...(query
            ? [
                {
                  id: "q",
                  label: query,
                  onRemove: () => filters.set({ q: null }),
                },
              ]
            : []),
          ...states.map((state) => ({
            id: state,
            label: `${t.state}: ${t.states[state as Task["state"]]}`,
            onRemove: () =>
              filters.set({
                state: states.filter((other) => other !== state).join(),
              }),
          })),
          ...priorities.map((name) => ({
            id: name,
            label: `${t.priority}: ${t.priorities[name as Task["priority"]]}`,
            onRemove: () =>
              filters.set({
                priority: priorities.filter((other) => other !== name).join(),
              }),
          })),
        ]}
        onClear={clear}
        labels={ui.filterBar}
        actions={
          <ColumnPicker
            columns={columns}
            hidden={hidden}
            onChange={setHidden}
            labels={ui.columnPicker}
          />
        }
      >
        <SearchBox
          data-testid="tasks-search"
          label={t.searchTasks}
          value={query}
          onChange={(q) => filters.set({ q })}
        />
        <FacetFilter
          data-testid="filter-state"
          label={t.state}
          options={TASK_STATES.map((name) => ({
            value: name,
            label: t.states[name],
            icon: STATE_LOOK[name].icon,
            count: count(name),
          }))}
          value={states}
          onChange={(next) => filters.set({ state: next.join() })}
          labels={ui.facetFilter}
        />
        <FacetFilter
          data-testid="filter-priority"
          label={t.priority}
          options={PRIORITIES.map((name) => ({
            value: name,
            label: t.priorities[name],
            icon: PRIORITY_ICON[name],
          }))}
          value={priorities}
          onChange={(next) => filters.set({ priority: next.join() })}
          labels={ui.facetFilter}
        />
      </FilterBar>
      <DataTable
        data-testid="tasks"
        label={pages["/tasks"]}
        columns={columns}
        hidden={hidden}
        rows={rows}
        rowId={(task) => task.id}
        sort={filters.sort}
        onSortChange={filters.onSortChange}
        page={filters.page}
        pageSize={filters.pageSize}
        pageSizes={{ options: PAGE_SIZES, onChange: filters.onPageSizeChange }}
        onPageChange={filters.onPageChange}
        empty={
          <EmptyState title={t.noTasks}>
            <Button
              data-testid="tasks-clear-filters"
              variant="outline"
              onClick={clear}
            >
              {ui.filterBar.clear}
            </Button>
          </EmptyState>
        }
        labels={ui.dataTable}
      />
      {form.dialog}
    </div>
  )
}

export function BoardPage() {
  const t = useText(workText)
  const { pages } = useText(shellText)
  const { ui } = useApp()
  const { tasks } = useAppData()
  const form = useTaskForm()
  return (
    <div className="grid gap-5 [&>*]:min-w-0">
      <PageHeader title={pages["/board"]} description={t.boardHint} />
      <Kanban
        label={pages["/board"]}
        columns={TASK_STATES.map((state) => ({
          id: state,
          label: t.states[state],
        }))}
        cards={tasks}
        cardId={(task) => task.id}
        cardName={(task) => task.title}
        columnOf={(task) => task.state}
        onMove={(id, state) =>
          form.change(id, { state: state as Task["state"] })
        }
        onAdd={(state) => form.add(state as Task["state"])}
        labels={ui.kanban}
        renderCard={(task) => (
          <div className="grid gap-2">
            <button
              data-testid={`board-open-${task.id}`}
              type="button"
              className="text-left font-medium underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring"
              onClick={() => form.edit(task.id)}
            >
              {task.title}
            </button>
            <div className="-mr-7 flex flex-wrap items-center gap-x-3 gap-y-1 text-muted-foreground">
              <PersonAvatar name={task.owner} className="size-6 text-xs" />
              <PriorityLabel priority={task.priority} />
              <Due task={task} />
            </div>
          </div>
        )}
      />
      {form.dialog}
    </div>
  )
}
