import { zodResolver } from "@hookform/resolvers/zod"
import { Building2, Check, Hexagon } from "lucide-react"
import { useMemo, useState, type ReactNode } from "react"
import { Controller, useForm } from "react-hook-form"
import { Link, useNavigate } from "react-router"
import { z } from "zod"

import { AuthDivider, AuthLayout } from "@/components/auth-layout"
import { CodeInput } from "@/components/code-input"
import { FormField } from "@/components/form-field"
import { LanguageMenu } from "@/components/language-menu"
import { PasswordInput } from "@/components/password-input"
import { Steps } from "@/components/steps"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { requiredText } from "@/lib/form-schema"
import { notify } from "@/lib/notify"

import { LANGUAGES } from "@/app/languages"
import { useApp, useText } from "@/app/context"
import { accountText } from "./text/account"
import { shellText } from "@/app/shell-text"

const link = "font-medium text-foreground underline-offset-4 hover:underline"

function Frame({
  title,
  hint,
  aside,
  footer,
  children,
}: {
  title: string
  hint?: string
  aside?: ReactNode
  footer: ReactNode
  children: ReactNode
}) {
  const { language, setLanguage, ui } = useApp()
  const { app } = useText(shellText)
  return (
    <>
      <title>{`${title} · ${app}`}</title>
      <AuthLayout
        brand={{ name: app, mark: <Hexagon aria-hidden className="size-4" /> }}
        title={title}
        description={hint}
        aside={aside}
        footer={footer}
        actions={
          <LanguageMenu
            value={language}
            onChange={setLanguage}
            languages={LANGUAGES}
            label={ui.languageMenu}
          />
        }
      >
        {children}
      </AuthLayout>
    </>
  )
}

function ProductAside() {
  const t = useText(accountText)
  return (
    <div className="grid max-w-md gap-6">
      <h2 className="text-3xl font-semibold tracking-tight">{t.asideTitle}</h2>
      <ul className="grid gap-3">
        {t.asidePoints.map((point) => (
          <li key={point} className="flex gap-3">
            <Check
              aria-hidden
              className="mt-0.5 size-5 shrink-0 text-primary"
            />
            {point}
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Every sample form ends here: it says that nothing was checked, and opens the app. */
function useEnter() {
  const t = useText(accountText)
  const navigate = useNavigate()
  return () => {
    notify.info(t.sample)
    void navigate("/")
  }
}

function Providers() {
  const t = useText(accountText)
  const enter = useEnter()
  return (
    <>
      <div className="grid grid-cols-2 gap-2">
        <Button
          data-testid="sign-in-company"
          type="button"
          variant="outline"
          onClick={enter}
        >
          <Building2 aria-hidden data-icon="inline-start" />
          {t.withCompany}
        </Button>
        <Button
          data-testid="sign-in-google"
          type="button"
          variant="outline"
          onClick={enter}
        >
          {t.withGoogle}
        </Button>
      </div>
      <AuthDivider>{t.or}</AuthDivider>
    </>
  )
}

export function SignInPage({ split = false }: { split?: boolean }) {
  const t = useText(accountText)
  const { ui } = useApp()
  const enter = useEnter()
  const schema = useMemo(
    () =>
      z.object({
        email: z.string().trim().pipe(z.email(t.emailNeeded)),
        password: z.string().min(1, t.passwordNeeded),
        remember: z.boolean(),
      }),
    [t]
  )
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: { email: "", password: "", remember: false },
  })
  return (
    <Frame
      title={t.signIn}
      hint={t.signInHint}
      aside={split ? <ProductAside /> : undefined}
      footer={
        <>
          {t.noAccount}{" "}
          <Link
            data-testid="sign-in-to-sign-up"
            className={link}
            to={split ? "/sign-up/split" : "/sign-up"}
          >
            {t.signUp}
          </Link>
        </>
      }
    >
      <Providers />
      <form
        noValidate
        className="grid gap-4"
        onSubmit={(event) => void handleSubmit(enter)(event)}
      >
        <FormField control={control} name="email" label={t.email}>
          {(props) => <Input {...props} type="email" autoComplete="username" />}
        </FormField>
        <FormField control={control} name="password" label={t.password}>
          {(props) => (
            <PasswordInput
              {...props}
              autoComplete="current-password"
              labels={ui.password}
            />
          )}
        </FormField>
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <Controller
            control={control}
            name="remember"
            render={({ field }) => (
              <label className="flex items-center gap-2">
                <Checkbox
                  data-testid="field-remember"
                  checked={field.value}
                  onCheckedChange={(on) => field.onChange(on === true)}
                />
                {t.remember}
              </label>
            )}
          />
          <Link
            data-testid="sign-in-forgot"
            className={link}
            to={split ? "/reset-password/split" : "/reset-password"}
          >
            {t.forgot}
          </Link>
        </div>
        <Button data-testid="sign-in-submit" type="submit" size="lg">
          {t.signIn}
        </Button>
      </form>
    </Frame>
  )
}

export function SignUpPage({ split = false }: { split?: boolean }) {
  const t = useText(accountText)
  const { ui } = useApp()
  const enter = useEnter()
  const schema = useMemo(
    () =>
      z
        .object({
          name: requiredText(t.nameNeeded),
          email: z.string().trim().pipe(z.email(t.emailNeeded)),
          password: z.string().min(10, t.passwordShort),
          repeat: z.string(),
          agree: z.boolean().refine(Boolean, t.agreeNeeded),
        })
        .refine((values) => values.password === values.repeat, {
          path: ["repeat"],
          message: t.passwordDiffers,
        }),
    [t]
  )
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: {
      name: "",
      email: "",
      password: "",
      repeat: "",
      agree: false,
    },
  })
  return (
    <Frame
      title={t.signUp}
      hint={t.signUpHint}
      aside={split ? <ProductAside /> : undefined}
      footer={
        <>
          {t.haveAccount}{" "}
          <Link
            data-testid="sign-up-to-sign-in"
            className={link}
            to={split ? "/sign-in/split" : "/sign-in"}
          >
            {t.signIn}
          </Link>
        </>
      }
    >
      <form
        noValidate
        className="grid gap-4"
        onSubmit={(event) => void handleSubmit(enter)(event)}
      >
        <FormField control={control} name="name" label={t.name}>
          {(props) => <Input {...props} autoComplete="name" />}
        </FormField>
        <FormField control={control} name="email" label={t.email}>
          {(props) => <Input {...props} type="email" autoComplete="username" />}
        </FormField>
        <FormField
          control={control}
          name="password"
          label={t.password}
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
        <Controller
          control={control}
          name="agree"
          render={({ field, fieldState }) => (
            <div className="grid gap-1.5 text-sm">
              <label className="flex items-center gap-2">
                <Checkbox
                  data-testid="field-terms"
                  ref={field.ref}
                  checked={field.value}
                  onBlur={field.onBlur}
                  aria-invalid={fieldState.invalid}
                  aria-describedby={
                    fieldState.error ? "agree-error" : undefined
                  }
                  onCheckedChange={(on) => field.onChange(on === true)}
                />
                {t.agree}
              </label>
              {fieldState.error && (
                <p id="agree-error" role="alert" className="text-danger">
                  {fieldState.error.message}
                </p>
              )}
            </div>
          )}
        />
        <Button data-testid="sign-up-submit" type="submit" size="lg">
          {t.signUp}
        </Button>
      </form>
    </Frame>
  )
}

export function ResetPasswordPage({ split = false }: { split?: boolean }) {
  const t = useText(accountText)
  const { ui } = useApp()
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const steps = (
    <Steps
      label={t.stepsLabel}
      labels={ui.steps}
      steps={t.resetSteps.map(({ title, hint }, index) => ({
        id: title,
        label: title,
        description: split ? hint : undefined,
        state: index < step ? "done" : index === step ? "current" : "todo",
      }))}
    />
  )
  const home = split ? "/sign-in/split" : "/sign-in"
  return (
    <Frame
      title={split ? t.resetSteps[step].title : t.reset}
      hint={t.resetSteps[step].hint}
      aside={
        split ? (
          <div className="grid max-w-md gap-6">
            <h2 className="text-3xl font-semibold tracking-tight">{t.reset}</h2>
            <div className="max-w-xs">{steps}</div>
          </div>
        ) : undefined
      }
      footer={
        <Link data-testid="reset-password-back" className={link} to={home}>
          {t.backToSignIn}
        </Link>
      }
    >
      {!split && steps}
      {step === 0 && (
        <EmailStep
          onDone={(email) => {
            notify.info(t.codeSent(email))
            setStep(1)
          }}
        />
      )}
      {step === 1 && <CodeStep onDone={() => setStep(2)} />}
      {step === 2 && (
        <NewPasswordStep
          onDone={() => {
            notify.success(t.passwordSaved)
            void navigate(home)
          }}
        />
      )}
    </Frame>
  )
}

function EmailStep({ onDone }: { onDone: (email: string) => void }) {
  const t = useText(accountText)
  const schema = useMemo(
    () => z.object({ email: z.string().trim().pipe(z.email(t.emailNeeded)) }),
    [t]
  )
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: { email: "" },
  })
  return (
    <form
      noValidate
      className="grid gap-4"
      onSubmit={(event) =>
        void handleSubmit(({ email }) => onDone(email))(event)
      }
    >
      <FormField control={control} name="email" label={t.email}>
        {(props) => <Input {...props} type="email" autoComplete="username" />}
      </FormField>
      <Button data-testid="reset-password-send-code" type="submit" size="lg">
        {t.sendCode}
      </Button>
    </form>
  )
}

function CodeStep({ onDone }: { onDone: () => void }) {
  const t = useText(accountText)
  const schema = useMemo(
    () => z.object({ code: z.string().length(6, t.codeNeeded) }),
    [t]
  )
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(schema),
    mode: "onSubmit",
    defaultValues: { code: "" },
  })
  return (
    <form
      noValidate
      className="grid gap-4"
      onSubmit={(event) => void handleSubmit(onDone)(event)}
    >
      <FormField control={control} name="code" label={t.code}>
        {(props) => <CodeInput {...props} autoFocus />}
      </FormField>
      <Button data-testid="reset-password-confirm-code" type="submit" size="lg">
        {t.confirmCode}
      </Button>
    </form>
  )
}

function NewPasswordStep({ onDone }: { onDone: () => void }) {
  const t = useText(accountText)
  const { ui } = useApp()
  const schema = useMemo(
    () =>
      z
        .object({
          password: z.string().min(10, t.passwordShort),
          repeat: z.string(),
        })
        .refine((values) => values.password === values.repeat, {
          path: ["repeat"],
          message: t.passwordDiffers,
        }),
    [t]
  )
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: { password: "", repeat: "" },
  })
  return (
    <form
      noValidate
      className="grid gap-4"
      onSubmit={(event) => void handleSubmit(onDone)(event)}
    >
      <FormField
        control={control}
        name="password"
        label={t.newPassword}
        hint={t.passwordHint}
      >
        {(props) => (
          <PasswordInput
            {...props}
            autoFocus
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
      <Button data-testid="reset-password-save" type="submit" size="lg">
        {t.savePassword}
      </Button>
    </form>
  )
}
