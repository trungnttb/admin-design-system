import { zodResolver } from "@hookform/resolvers/zod"
import {
  Archive,
  Inbox,
  MailOpen,
  PenLine,
  Send,
  Trash2,
  type LucideIcon,
} from "lucide-react"
import { useMemo, useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { ChatComposer } from "@/components/chat"
import { FormDialog } from "@/components/form-dialog"
import { FormField } from "@/components/form-field"
import { FormGrid } from "@/components/form-layout"
import { PageHeader } from "@/components/page-header"
import { EmptyState } from "@/components/page-states"
import { Person } from "@/components/person"
import { SegmentedControl } from "@/components/segmented-control"
import { SelectInput } from "@/components/select-input"
import { SplitItem, SplitView } from "@/components/split-view"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { requiredText } from "@/lib/form-schema"
import { foldText } from "@/lib/form-values"
import { notify } from "@/lib/notify"

import { useApp, useText } from "@/app/context"
import { FOLDERS, ME, type Folder, type Mail } from "./data/messages"
import { emailOf } from "./data/people"
import { SearchBox } from "./parts"
import { useAppData } from "./state"
import { shellText } from "@/app/shell-text"
import { workText } from "./text/work"

const ICONS: Record<Folder, LucideIcon> = {
  inbox: Inbox,
  sent: Send,
  archive: Archive,
  trash: Trash2,
}

export function MailPage() {
  const t = useText(workText)
  const { pages } = useText(shellText)
  const { ui } = useApp()
  const { mails, setMails } = useAppData()
  const [folder, setFolder] = useState<Folder>("inbox")
  const [only, setOnly] = useState<"all" | "unread">("all")
  const [query, setQuery] = useState("")
  const [openId, setOpenId] = useState<string | null>(null)
  const [writing, setWriting] = useState(false)

  const unread = mails.filter(
    (mail) => mail.folder === "inbox" && !mail.read
  ).length
  // The open message stays in the list after it has been read.
  const listed = mails.filter(
    (mail) =>
      mail.folder === folder &&
      (only === "all" || !mail.read || mail.id === openId) &&
      foldText(`${mail.from} ${mail.subject} ${mail.body}`).includes(
        foldText(query.trim())
      )
  )
  const mail = mails.find(
    (item) => item.id === openId && item.folder === folder
  )
  const change = (id: string, changes: Partial<Mail>) =>
    setMails((all) =>
      all.map((item) => (item.id === id ? { ...item, ...changes } : item))
    )

  function move(target: Mail, to: Folder, message: string) {
    change(target.id, { folder: to })
    setOpenId(null)
    notify.success(message, {
      label: t.undo,
      onClick: () => change(target.id, { folder: target.folder }),
    })
  }
  const send = (subject: string, body: string) =>
    setMails((all) => [
      {
        id: `T${Date.now()}`,
        folder: "sent",
        from: ME,
        email: emailOf(ME),
        subject,
        body,
        time: t.now,
        read: true,
      },
      ...all,
    ])
  function choose(next: Folder) {
    setFolder(next)
    setOpenId(null)
  }

  const folderButton = (name: Folder) => {
    const Icon = ICONS[name]
    return (
      <li key={name}>
        <button
          data-testid={`mail-folder-${name}`}
          type="button"
          aria-current={folder === name || undefined}
          onClick={() => choose(name)}
          className="flex h-9 w-full items-center gap-2 rounded-md px-3 text-sm font-medium hover:bg-muted/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring aria-[current]:bg-muted"
        >
          <Icon aria-hidden className="size-4 text-muted-foreground" />
          {t.folders[name]}
          {name === "inbox" && unread > 0 && (
            <span className="ml-auto font-normal text-muted-foreground tabular-nums">
              {unread}
            </span>
          )}
        </button>
      </li>
    )
  }

  return (
    <div className="grid gap-5 [&>*]:min-w-0">
      <PageHeader
        title={pages["/mail"]}
        actions={
          <Button data-testid="mail-compose" onClick={() => setWriting(true)}>
            <PenLine aria-hidden data-icon="inline-start" />
            {t.compose}
          </Button>
        }
      />
      <SplitView
        open={mail !== undefined}
        onBack={() => setOpenId(null)}
        labels={ui.splitView}
        nav={
          <nav aria-label={t.folder}>
            <ul className="grid gap-0.5">{FOLDERS.map(folderButton)}</ul>
          </nav>
        }
        list={
          <>
            <div className="grid gap-2 border-b p-2">
              <div className="@5xl:hidden">
                <SelectInput
                  data-testid="mail-folder"
                  aria-label={t.folder}
                  value={folder}
                  onChange={(value) => choose(value as Folder)}
                  options={FOLDERS.map((name) => ({
                    value: name,
                    label: t.folders[name],
                  }))}
                />
              </div>
              <SearchBox
                data-testid="mail-search"
                className="w-full"
                label={t.searchMail}
                value={query}
                onChange={setQuery}
              />
              <SegmentedControl
                data-testid="mail-show"
                size="sm"
                label={t.show}
                options={[
                  { value: "all", label: t.allMail },
                  { value: "unread", label: t.unread },
                ]}
                value={only}
                onChange={setOnly}
              />
            </div>
            {listed.length === 0 ? (
              <EmptyState title={t.noMail} />
            ) : (
              <ul
                aria-label={t.folders[folder]}
                className="grid min-h-0 flex-1 content-start gap-0.5 overflow-y-auto p-2"
              >
                {listed.map((item) => (
                  <SplitItem
                    data-testid={`open-${item.id}`}
                    key={item.id}
                    active={item.id === openId}
                    title={item.from}
                    time={item.time}
                    unread={item.read ? undefined : t.unread}
                    onSelect={() => {
                      setOpenId(item.id)
                      change(item.id, { read: true })
                    }}
                  >
                    <span className="truncate">{item.subject}</span>
                    <span className="line-clamp-2 text-muted-foreground">
                      {item.body}
                    </span>
                  </SplitItem>
                ))}
              </ul>
            )}
          </>
        }
      >
        {mail ? (
          <article
            aria-label={mail.subject}
            className="flex min-h-0 flex-1 flex-col"
          >
            <header className="grid gap-3 border-b p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h2 className="text-lg font-semibold">{mail.subject}</h2>
                <div className="flex gap-1">
                  {mail.folder !== "archive" && (
                    <Button
                      data-testid="mail-archive"
                      variant="ghost"
                      size="icon"
                      aria-label={t.archive}
                      title={t.archive}
                      onClick={() => move(mail, "archive", t.archived)}
                    >
                      <Archive aria-hidden />
                    </Button>
                  )}
                  {mail.folder !== "trash" && (
                    <Button
                      data-testid="mail-trash"
                      variant="ghost"
                      size="icon"
                      aria-label={t.trash}
                      title={t.trash}
                      onClick={() => move(mail, "trash", t.trashed)}
                    >
                      <Trash2 aria-hidden />
                    </Button>
                  )}
                  <Button
                    data-testid="mail-mark-unread"
                    variant="ghost"
                    size="icon"
                    aria-label={t.markUnread}
                    title={t.markUnread}
                    onClick={() => {
                      change(mail.id, { read: false })
                      setOpenId(null)
                    }}
                  >
                    <MailOpen aria-hidden />
                  </Button>
                </div>
              </div>
              <div className="flex items-center justify-between gap-3 text-sm">
                <Person name={mail.from} detail={mail.email} />
                <span className="shrink-0 text-muted-foreground tabular-nums">
                  {mail.time}
                </span>
              </div>
            </header>
            <p className="min-h-0 flex-1 overflow-y-auto p-4 text-sm leading-relaxed whitespace-pre-line">
              {mail.body}
            </p>
            <div className="border-t p-3">
              <ChatComposer
                key={mail.id}
                placeholder={t.replyTo(mail.from)}
                labels={ui.chat}
                onSend={(body) => {
                  send(`Re: ${mail.subject.replace(/^Re: /, "")}`, body)
                  notify.success(t.replied)
                }}
              />
            </div>
          </article>
        ) : (
          <div className="grid flex-1 place-items-center">
            <EmptyState icon={MailOpen} title={t.chooseMail} />
          </div>
        )}
      </SplitView>
      <ComposeForm
        open={writing}
        onClose={() => setWriting(false)}
        onSend={({ subject, body }) => {
          send(subject, body)
          notify.success(t.sent)
        }}
      />
    </div>
  )
}

const EMPTY = { to: "", subject: "", body: "" }

function ComposeForm({
  open,
  onClose,
  onSend,
}: {
  open: boolean
  onClose: () => void
  onSend: (values: typeof EMPTY) => void
}) {
  const t = useText(workText)
  const { ui } = useApp()
  const schema = useMemo(
    () =>
      z.object({
        to: z.string().trim().pipe(z.email(t.emailNeeded)),
        subject: requiredText(t.subjectNeeded),
        body: requiredText(t.bodyNeeded),
      }),
    [t]
  )
  const { control, handleSubmit, reset, formState } = useForm({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: EMPTY,
  })
  const close = () => {
    reset()
    onClose()
  }
  return (
    <FormDialog
      data-testid="mail-form"
      open={open}
      title={t.compose}
      dirty={formState.isDirty}
      onClose={close}
      onSubmit={() =>
        void handleSubmit((values) => {
          onSend(values)
          close()
        })()
      }
      labels={{ ...ui.formDialog, submit: t.send }}
    >
      <FormGrid>
        <FormField
          control={control}
          name="to"
          label={t.to}
          className="sm:col-span-2"
        >
          {(props) => <Input {...props} type="email" />}
        </FormField>
        <FormField
          control={control}
          name="subject"
          label={t.subject}
          className="sm:col-span-2"
        >
          {(props) => <Input {...props} />}
        </FormField>
        <FormField
          control={control}
          name="body"
          label={t.body}
          className="sm:col-span-2"
        >
          {(props) => <Textarea {...props} rows={6} />}
        </FormField>
      </FormGrid>
    </FormDialog>
  )
}
