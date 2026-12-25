import { zodResolver } from "@hookform/resolvers/zod"
import {
  CircleCheck,
  Ellipsis,
  Eye,
  Lock,
  LockOpen,
  Mail,
  Pencil,
  UserPlus,
  Users,
  type LucideIcon,
} from "lucide-react"
import { useMemo, useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { ColumnPicker } from "@/components/column-picker"
import { DataTable, type DataTableColumn } from "@/components/data-table"
import { DetailList, DetailPanel } from "@/components/detail-panel"
import { FacetFilter } from "@/components/facet-filter"
import { FilterBar } from "@/components/filter-bar"
import { FormDialog } from "@/components/form-dialog"
import { FormField } from "@/components/form-field"
import { FormGrid } from "@/components/form-layout"
import { PageHeader } from "@/components/page-header"
import { EmptyState } from "@/components/page-states"
import { Person } from "@/components/person"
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
import { requiredText } from "@/lib/form-schema"
import { foldText } from "@/lib/form-values"
import { notify } from "@/lib/notify"

import { useApp, useText } from "@/app/context"
import { BRANCHES } from "@/app/branches"
import { ROLES, USER_STATUSES, type User } from "./data/people"
import { renderLink, SearchBox } from "./parts"
import { useAppData } from "./state"
import { shellText } from "@/app/shell-text"
import { workText } from "./text/work"
import { PAGE_SIZES, useFilters } from "@/lib/use-filters"

const LOOK: Record<User["status"], { icon: LucideIcon; tone: StatusTone }> = {
  active: { icon: CircleCheck, tone: "success" },
  invited: { icon: Mail, tone: "neutral" },
  locked: { icon: Lock, tone: "danger" },
}

export function UsersPage() {
  const t = useText(workText)
  const { pages } = useText(shellText)
  const { ui, format, language, inBranch } = useApp()
  const { users, setUsers } = useAppData()
  const filters = useFilters()
  const [hidden, setHidden] = useHiddenColumns("erp.users.columns")
  const [form, setForm] = useState<{ open: boolean; id?: string }>({
    open: false,
  })

  const query = filters.text("q")
  const roles = filters.list("role")
  const states = filters.list("state")
  const own = users.filter(inBranch)
  const rows = own.filter(
    (user) =>
      (roles.length === 0 || roles.includes(user.role)) &&
      (states.length === 0 || states.includes(user.status)) &&
      foldText(`${user.name} ${user.email}`).includes(foldText(query.trim()))
  )
  const count = (status: User["status"]) =>
    own.filter((user) => user.status === status).length
  const viewed = users.find((user) => user.id === filters.text("view"))
  const branchName = (id: string) =>
    BRANCHES.find((branch) => branch.id === id)?.name[language] ?? id
  const seen = (user: User) =>
    user.lastSeen ? format.date(user.lastSeen) : t.never

  const setStatus = (user: User, status: User["status"]) =>
    setUsers((all) =>
      all.map((item) => (item.id === user.id ? { ...item, status } : item))
    )
  function toggleLock(user: User) {
    const locking = user.status !== "locked"
    setStatus(user, locking ? "locked" : "active")
    notify.success(locking ? t.locked(user.name) : t.unlocked(user.name), {
      label: t.undo,
      onClick: () => setStatus(user, user.status),
    })
  }

  const columns: DataTableColumn<User>[] = [
    {
      id: "user",
      label: t.user,
      rowHeader: true,
      compare: (a, b) => a.name.localeCompare(b.name, "vi"),
      cell: (user) => (
        <Person className="min-w-max" name={user.name} detail={user.email} />
      ),
    },
    {
      id: "role",
      label: t.role,
      compare: (a, b) => ROLES.indexOf(a.role) - ROLES.indexOf(b.role),
      cell: (user) => t.roles[user.role],
    },
    { id: "branch", label: t.branch, cell: (user) => branchName(user.branch) },
    {
      id: "status",
      label: t.state,
      cell: (user) => (
        <StatusBadge {...LOOK[user.status]}>
          {t.userStates[user.status]}
        </StatusBadge>
      ),
    },
    {
      id: "lastSeen",
      label: t.lastSeen,
      compare: (a, b) => (a.lastSeen ?? "").localeCompare(b.lastSeen ?? ""),
      cell: (user) => <span className="tabular-nums">{seen(user)}</span>,
    },
    {
      id: "actions",
      label: t.actions,
      hideLabel: true,
      align: "right",
      cell: (user) => (
        <span className="inline-flex">
          <Button
            data-testid={`users-view-${user.id}`}
            variant="ghost"
            size="icon-sm"
            aria-label={t.viewUser(user.name)}
            title={t.viewUser(user.name)}
            onClick={() => filters.set({ view: user.id })}
          >
            <Eye aria-hidden />
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  data-testid={`users-actions-${user.id}`}
                  variant="ghost"
                  size="icon-sm"
                  aria-label={t.actionsFor(user.name)}
                />
              }
            >
              <Ellipsis aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-auto min-w-44">
              <DropdownMenuItem
                data-testid={`users-edit-${user.id}`}
                onClick={() => setForm({ open: true, id: user.id })}
              >
                <Pencil aria-hidden />
                {t.edit}
              </DropdownMenuItem>
              <DropdownMenuItem
                data-testid={`users-toggle-lock-${user.id}`}
                onClick={() => toggleLock(user)}
              >
                {user.status === "locked" ? (
                  <LockOpen aria-hidden />
                ) : (
                  <Lock aria-hidden />
                )}
                {user.status === "locked" ? t.unlock : t.lock}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </span>
      ),
    },
  ]

  const clear = () => filters.set({ q: null, role: null, state: null })
  return (
    <div className="grid gap-5 [&>*]:min-w-0">
      <PageHeader
        title={pages["/users"]}
        description={t.usersHint(format.number(own.length))}
        actions={
          <Button
            data-testid="user-invite"
            onClick={() => setForm({ open: true })}
          >
            <UserPlus aria-hidden data-icon="inline-start" />
            {t.invite}
          </Button>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          data-testid="stat-all-users"
          icon={Users}
          label={t.allUsers}
          value={format.number(own.length)}
          href="/users"
          renderLink={renderLink}
        />
        {USER_STATUSES.map((status) => (
          <StatCard
            data-testid={`stat-${status}`}
            key={status}
            icon={LOOK[status].icon}
            label={t.userStates[status]}
            value={format.number(count(status))}
            href={`/users?state=${status}`}
            renderLink={renderLink}
          />
        ))}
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
          ...roles.map((role) => ({
            id: role,
            label: `${t.role}: ${t.roles[role as User["role"]]}`,
            onRemove: () =>
              filters.set({
                role: roles.filter((other) => other !== role).join(),
              }),
          })),
          ...states.map((state) => ({
            id: state,
            label: `${t.state}: ${t.userStates[state as User["status"]]}`,
            onRemove: () =>
              filters.set({
                state: states.filter((other) => other !== state).join(),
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
          data-testid="users-search"
          label={t.searchUsers}
          value={query}
          onChange={(q) => filters.set({ q })}
        />
        <FacetFilter
          data-testid="filter-role"
          label={t.role}
          options={ROLES.map((role) => ({ value: role, label: t.roles[role] }))}
          value={roles}
          onChange={(next) => filters.set({ role: next.join() })}
          labels={ui.facetFilter}
        />
        <FacetFilter
          data-testid="filter-state"
          label={t.state}
          options={USER_STATUSES.map((status) => ({
            value: status,
            label: t.userStates[status],
            icon: LOOK[status].icon,
          }))}
          value={states}
          onChange={(next) => filters.set({ state: next.join() })}
          labels={ui.facetFilter}
        />
      </FilterBar>
      <DataTable
        data-testid="users"
        label={pages["/users"]}
        columns={columns}
        hidden={hidden}
        rows={rows}
        rowId={(user) => user.id}
        sort={filters.sort}
        onSortChange={filters.onSortChange}
        page={filters.page}
        pageSize={filters.pageSize}
        pageSizes={{ options: PAGE_SIZES, onChange: filters.onPageSizeChange }}
        onPageChange={filters.onPageChange}
        empty={
          <EmptyState title={t.noUsers}>
            <Button
              data-testid="users-clear-filters"
              variant="outline"
              onClick={clear}
            >
              {ui.filterBar.clear}
            </Button>
          </EmptyState>
        }
        labels={ui.dataTable}
      />
      <DetailPanel
        data-testid="user"
        open={viewed !== undefined}
        onClose={() => filters.set({ view: null })}
        title={viewed?.name ?? ""}
        description={viewed?.email ?? ""}
        meta={
          viewed && (
            <StatusBadge {...LOOK[viewed.status]}>
              {t.userStates[viewed.status]}
            </StatusBadge>
          )
        }
        labels={ui.detailPanel}
        footer={
          viewed && (
            <>
              <Button
                data-testid="user-toggle-lock"
                variant="outline"
                onClick={() => toggleLock(viewed)}
              >
                {viewed.status === "locked" ? t.unlock : t.lock}
              </Button>
              <Button
                data-testid="user-edit"
                onClick={() => setForm({ open: true, id: viewed.id })}
              >
                {t.edit}
              </Button>
            </>
          )
        }
      >
        {viewed && (
          <DetailList
            data-testid="user-details"
            items={[
              { label: t.role, value: t.roles[viewed.role] },
              { label: t.branch, value: branchName(viewed.branch) },
              { label: t.lastSeen, value: seen(viewed) },
            ]}
          />
        )}
      </DetailPanel>
      <UserForm
        open={form.open}
        user={users.find((user) => user.id === form.id)}
        onClose={() => setForm((current) => ({ ...current, open: false }))}
        onSave={(values) => {
          if (form.id) {
            setUsers((all) =>
              all.map((user) =>
                user.id === form.id ? { ...user, ...values } : user
              )
            )
            notify.success(t.saved(values.name))
          } else {
            setUsers((all) => [
              {
                ...values,
                id: `U-${101 + all.length}`,
                status: "invited",
                lastSeen: null,
              },
              ...all,
            ])
            notify.success(t.invited(values.name))
          }
        }}
      />
    </div>
  )
}

type UserValues = Pick<User, "name" | "email" | "role" | "branch">

function UserForm({
  open,
  user,
  onClose,
  onSave,
}: {
  open: boolean
  user?: User
  onClose: () => void
  onSave: (values: UserValues) => void
}) {
  const t = useText(workText)
  const { ui, language, branch } = useApp()
  const { users } = useAppData()
  const schema = useMemo(
    () =>
      z.object({
        name: requiredText(t.nameNeeded),
        email: z.string().trim().pipe(z.email(t.emailNeeded)),
        role: z.enum(ROLES),
        branch: z.string(),
      }),
    [t]
  )
  const values = useMemo<UserValues>(
    () =>
      user
        ? {
            name: user.name,
            email: user.email,
            role: user.role,
            branch: user.branch,
          }
        : {
            name: "",
            email: "",
            role: "viewer",
            branch: branch === "all" ? "hn" : branch,
          },
    [user, branch]
  )
  const { control, handleSubmit, reset, setError, formState } =
    useForm<UserValues>({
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
      data-testid="user-form"
      open={open}
      title={user ? t.editUser : t.invite}
      description={user ? undefined : t.inviteHint}
      dirty={formState.isDirty}
      onClose={close}
      onSubmit={() =>
        void handleSubmit((output) => {
          const taken = users.find(
            (other) =>
              other.id !== user?.id &&
              other.email.toLowerCase() === output.email.toLowerCase()
          )
          if (taken)
            return setError(
              "email",
              { message: t.emailTaken(taken.name) },
              { shouldFocus: true }
            )
          onSave(output)
          close()
        })()
      }
      labels={{ ...ui.formDialog, submit: user ? t.save : t.invite }}
    >
      <FormGrid>
        <FormField control={control} name="name" label={t.name}>
          {(props) => <Input {...props} autoComplete="off" />}
        </FormField>
        <FormField control={control} name="email" label={t.email}>
          {(props) => <Input {...props} type="email" autoComplete="off" />}
        </FormField>
        <FormField control={control} name="role" label={t.role}>
          {(props) => (
            <SelectInput
              {...props}
              options={ROLES.map((role) => ({
                value: role,
                label: t.roles[role],
              }))}
            />
          )}
        </FormField>
        <FormField control={control} name="branch" label={t.branch}>
          {(props) => (
            <SelectInput
              {...props}
              options={BRANCHES.map((item) => ({
                value: item.id,
                label: item.name[language],
              }))}
            />
          )}
        </FormField>
      </FormGrid>
    </FormDialog>
  )
}
