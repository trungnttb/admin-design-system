import { zodResolver } from "@hookform/resolvers/zod"
import { useMemo, useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { FormField } from "@/components/form-field"
import { FormBar, FormGrid } from "@/components/form-layout"
import { PageHeader } from "@/components/page-header"
import { PasswordInput } from "@/components/password-input"
import { SelectInput } from "@/components/select-input"
import { SettingGroup, SettingRow } from "@/components/settings"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { useAppearance } from "@/hooks/use-appearance"
import { APPEARANCE_OPTIONS, type Appearance } from "@/lib/appearance"
import { requiredText } from "@/lib/form-schema"
import { notify } from "@/lib/notify"
import { themeCustomizerLabels } from "@/lib/theme-customizer-labels"

import { useApp, useText, type Language } from "@/app/context"
import { BRANCHES } from "@/app/branches"
import { ME } from "./data/messages"
import { emailOf } from "./data/people"
import { LANGUAGES } from "@/app/languages"
import { WORK_PAGES } from "@/app/pages"
import { accountText } from "./text/account"
import { shellText } from "@/app/shell-text"

const page = "grid max-w-3xl gap-6 [&>*]:min-w-0"

export function ProfilePage() {
  const t = useText(accountText)
  const { pages, role } = useText(shellText)
  const schema = useMemo(
    () =>
      z.object({
        name: requiredText(t.nameNeeded),
        email: z.string().trim().pipe(z.email(t.emailNeeded)),
        title: z.string(),
        phone: z.string(),
        about: z.string().max(160, t.aboutLong),
      }),
    [t]
  )
  const { control, handleSubmit, reset, formState } = useForm({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: {
      name: ME,
      email: emailOf(ME),
      title: role,
      phone: "0900 000 100",
      about: "",
    },
  })
  const invalid = Object.keys(formState.errors).length > 0
  return (
    <form
      noValidate
      className="flex min-h-[calc(100dvh-7rem)] flex-col gap-6"
      onSubmit={(event) =>
        void handleSubmit((values) => {
          if (!formState.isDirty) return
          reset(values)
          notify.success(t.saved)
        })(event)
      }
    >
      <PageHeader
        title={pages["/settings/profile"]}
        description={t.profileHint}
      />
      <div className="max-w-3xl flex-1">
        <FormGrid>
          <FormField control={control} name="name" label={t.name}>
            {(props) => <Input {...props} autoComplete="name" />}
          </FormField>
          <FormField control={control} name="email" label={t.email}>
            {(props) => <Input {...props} type="email" autoComplete="email" />}
          </FormField>
          <FormField control={control} name="title" label={t.title}>
            {(props) => <Input {...props} />}
          </FormField>
          <FormField control={control} name="phone" label={t.phone}>
            {(props) => <Input {...props} type="tel" autoComplete="tel" />}
          </FormField>
          <FormField
            control={control}
            name="about"
            label={t.about}
            hint={t.aboutHint}
            className="sm:col-span-2"
          >
            {(props) => <Textarea {...props} />}
          </FormField>
        </FormGrid>
      </div>
      <FormBar
        invalid={invalid}
        status={invalid ? t.invalid : formState.isDirty && t.unsaved}
      >
        <Button
          data-testid="profile-save"
          type="submit"
          aria-disabled={!formState.isDirty}
        >
          {t.save}
        </Button>
      </FormBar>
    </form>
  )
}

export function AccountPage() {
  const t = useText(accountText)
  const shell = useText(shellText)
  const { ui, language, setLanguage, branch, setBranch } = useApp()
  const schema = useMemo(
    () =>
      z
        .object({
          old: z.string().min(1, t.passwordNeeded),
          password: z.string().min(10, t.passwordShort),
          repeat: z.string(),
        })
        .refine((values) => values.password === values.repeat, {
          path: ["repeat"],
          message: t.passwordDiffers,
        }),
    [t]
  )
  const { control, handleSubmit, reset } = useForm({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: { old: "", password: "", repeat: "" },
  })
  return (
    <div className={page}>
      <PageHeader
        title={shell.pages["/settings/account"]}
        description={t.accountHint}
      />
      <SettingGroup data-testid="settings-preferences" title={t.preferences}>
        <SettingRow
          data-testid="setting-language"
          title={t.language}
          description={t.languageHint}
        >
          {(props) => (
            <SelectInput
              {...props}
              className="w-44"
              value={language}
              onChange={(value) => setLanguage(value as Language)}
              options={Object.entries(LANGUAGES).map(([value, label]) => ({
                value,
                label,
              }))}
            />
          )}
        </SettingRow>
        <SettingRow
          data-testid="setting-default-branch"
          title={t.defaultBranch}
          description={t.defaultBranchHint}
        >
          {(props) => (
            <SelectInput
              {...props}
              className="w-44"
              value={branch}
              onChange={setBranch}
              options={[
                { value: "all", label: shell.allBranches },
                ...BRANCHES.map((item) => ({
                  value: item.id,
                  label: item.name[language],
                })),
              ]}
            />
          )}
        </SettingRow>
      </SettingGroup>
      <section className="grid gap-3">
        <div>
          <h2 className="font-medium">{t.changePassword}</h2>
          <p className="text-sm text-muted-foreground">
            {t.changePasswordHint}
          </p>
        </div>
        <form
          noValidate
          className="grid gap-5 rounded-xl border bg-card p-4"
          onSubmit={(event) =>
            void handleSubmit(() => {
              reset()
              notify.success(t.passwordChanged)
            })(event)
          }
        >
          <FormGrid>
            <FormField
              control={control}
              name="old"
              label={t.oldPassword}
              className="sm:col-span-2"
            >
              {(props) => (
                <PasswordInput
                  {...props}
                  autoComplete="current-password"
                  labels={ui.password}
                />
              )}
            </FormField>
            <FormField
              control={control}
              name="password"
              label={t.newPassword}
              hint={t.passwordHint}
            >
              {(props) => (
                <PasswordInput
                  {...props}
                  autoComplete="new-password"
                  labels={ui.password}
                />
              )}
            </FormField>
            <FormField control={control} name="repeat" label={t.repeat}>
              {(props) => (
                <PasswordInput
                  {...props}
                  autoComplete="new-password"
                  labels={ui.password}
                />
              )}
            </FormField>
          </FormGrid>
          <Button
            data-testid="account-change-password"
            type="submit"
            className="justify-self-end"
          >
            {t.changePassword}
          </Button>
        </form>
      </section>
    </div>
  )
}

const FONTS = {
  inter: "Inter",
  "be-vietnam-pro": "Be Vietnam Pro",
  "ibm-plex-sans": "IBM Plex Sans",
}

export function AppearancePage() {
  const t = useText(accountText)
  const { pages } = useText(shellText)
  const { language } = useApp()
  const { appearance, presets, setOption } = useAppearance()
  const labels = themeCustomizerLabels[language]
  const row = (
    name: Exclude<keyof Appearance, "font">,
    options: readonly string[] = APPEARANCE_OPTIONS[name]
  ) => (
    <SettingRow
      data-testid={`setting-${name}`}
      key={name}
      title={labels.groups[name]}
    >
      {(props) => (
        <SelectInput
          {...props}
          className="w-44"
          value={appearance[name]}
          onChange={(value) =>
            setOption(name, value as Appearance[typeof name])
          }
          options={options.map((value) => ({
            value,
            label:
              value === "neutral" && appearance.style === "macos"
                ? labels.macosNeutral
                : (labels.options[name] as Record<string, string>)[value],
          }))}
        />
      )}
    </SettingRow>
  )
  return (
    <div className={page}>
      <PageHeader
        title={pages["/settings/appearance"]}
        description={t.appearanceHint}
      />
      <SettingGroup data-testid="settings-look" title={t.look}>
        {row("mode")}
        {appearance.style === "macos"
          ? (["glass", "motion"] as const).map((name) => row(name))
          : row("ground")}
        {row("style")}
        {row("preset", presets)}
        <SettingRow data-testid="setting-font" title={labels.groups.font}>
          {(props) => (
            <SelectInput
              {...props}
              className="w-44"
              value={appearance.font}
              onChange={(value) =>
                setOption("font", value as Appearance["font"])
              }
              options={Object.entries(FONTS).map(([value, label]) => ({
                value,
                label,
              }))}
            />
          )}
        </SettingRow>
        {row("scale")}
      </SettingGroup>
      <SettingGroup data-testid="settings-tables" title={t.tables}>
        {row("density")}
        {row("radius")}
        {row("layout")}
      </SettingGroup>
    </div>
  )
}

const EMAIL_RULES = ["assigned", "waiting", "weekly", "security"] as const
const DEVICE_RULES = ["messages", "meetings"] as const
type Rule = (typeof EMAIL_RULES)[number] | (typeof DEVICE_RULES)[number]

export function NotificationsPage() {
  const t = useText(accountText)
  const { pages } = useText(shellText)
  const [on, setOn] = useState<ReadonlySet<Rule>>(
    new Set(["assigned", "waiting", "security", "meetings"])
  )
  const row = (rule: Rule) => (
    <SettingRow
      data-testid={`setting-${rule}`}
      key={rule}
      title={t.rules[rule][0]}
      description={t.rules[rule][1]}
    >
      {(props) => (
        <Switch
          {...props}
          disabled={rule === "security"}
          checked={on.has(rule)}
          onCheckedChange={(checked) =>
            setOn((current) => {
              const next = new Set(current)
              if (checked) next.add(rule)
              else next.delete(rule)
              return next
            })
          }
        />
      )}
    </SettingRow>
  )
  return (
    <div className={page}>
      <PageHeader
        title={pages["/settings/notifications"]}
        description={t.notificationsHint}
      />
      <SettingGroup data-testid="settings-by-email" title={t.byEmail}>
        {EMAIL_RULES.map(row)}
      </SettingGroup>
      <SettingGroup data-testid="settings-on-device" title={t.onDevice}>
        {DEVICE_RULES.map(row)}
      </SettingGroup>
    </div>
  )
}

export function MenuPage() {
  const t = useText(accountText)
  const { pages } = useText(shellText)
  const { hiddenPages, setHiddenPages } = useApp()
  return (
    <div className={page}>
      <PageHeader title={pages["/settings/menu"]} description={t.menuHint} />
      <SettingGroup
        data-testid="settings-menu-title"
        title={t.menuTitle}
        description={t.menuNote}
      >
        {WORK_PAGES.map(([path]) => (
          <SettingRow
            data-testid={`setting-${path}`}
            key={path}
            title={t.showPage(pages[path])}
          >
            {(props) => (
              <Switch
                {...props}
                checked={!hiddenPages.has(path)}
                onCheckedChange={(on) => {
                  const next = new Set(hiddenPages)
                  if (on) next.delete(path)
                  else next.add(path)
                  setHiddenPages(next)
                }}
              />
            )}
          </SettingRow>
        ))}
      </SettingGroup>
    </div>
  )
}
