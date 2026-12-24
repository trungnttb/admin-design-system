import { CircleCheck, CircleX, FileText, RotateCw, Upload, X } from "lucide-react"
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { checkFile } from "@/lib/file-rules"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

interface Item {
  id: string
  name: string
  /** Missing for a file that was already on the server. */
  file?: File
  state: "sending" | "done" | "failed" | "refused"
  reason?: "wrongType" | "tooLarge" | "tooMany"
  /** 0 to 1 */
  progress: number
  result?: string
  controller: AbortController
}

export interface FileUploadProps extends TestIdProps {
  /** Sends one file and returns its id on the server. The server must check type and size again. */
  upload: (file: File, options: { onProgress: (ratio: number) => void; signal: AbortSignal }) => Promise<string>
  /** Files the record already has. Read once, when the field appears. */
  initial?: { id: string; name: string }[]
  /** The ids of every file on the server: the initial ones that were kept, and those sent. */
  onChange: (ids: string[]) => void
  /** True while any file is being sent, so a form can wait before it submits. */
  onBusyChange?: (busy: boolean) => void
  /** Extensions with a dot: [".pdf", ".jpg"]. */
  accept: string[]
  maxMegabytes: number
  /** With 1, only one file can be chosen at a time. */
  maxFiles?: number
  disabled?: boolean
  labels: {
    title: string
    choose: string
    /** What is allowed: "PDF hoặc ảnh, tối đa 10 MB". */
    hint: string
    sending: string
    done: string
    failed: string
    wrongType: string
    tooLarge: string
    /** Needed with maxFiles. */
    tooMany?: string
    retry: (name: string) => string
    remove: (name: string) => string
  }
  className?: string
}

/** Drop files or choose them. Each one shows its own progress, and can be sent again or taken away. */
export function FileUpload({ upload, initial = [], onChange, onBusyChange, accept, maxMegabytes, maxFiles = Infinity, disabled = false, labels, className, "data-testid": test = "file-upload" }: FileUploadProps) {
  const [items, setItems] = useState<Item[]>(() =>
    initial.map(({ id, name }, index) => ({ id: String(index), name, state: "done", progress: 1, result: id, controller: new AbortController() }))
  )
  const [over, setOver] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const latest = useRef(items)
  const id = useId()
  /** Ids of this list only. What the server calls a file is its `result`, and may be any text. */
  const lastId = useRef(initial.length)
  // An upload ends long after the render that started it, and must not report to that render's onChange.
  const report = useRef({ onChange, onBusyChange })
  useLayoutEffect(() => {
    report.current = { onChange, onBusyChange }
  })

  const busy = (list: Item[]) => list.some((item) => item.state === "sending")

  function update(next: Item[]) {
    const changed = busy(next) !== busy(latest.current)
    latest.current = next
    setItems(next)
    if (changed) report.current.onBusyChange?.(busy(next))
  }
  const patch = (itemId: string, change: Partial<Item>) =>
    update(latest.current.map((item) => (item.id === itemId ? { ...item, ...change } : item)))
  const reportFiles = () => report.current.onChange(latest.current.flatMap((item) => (item.result ? [item.result] : [])))

  useEffect(() => () => latest.current.forEach((item) => item.controller.abort()), [])

  async function send(item: Item) {
    if (!item.file) return
    try {
      const result = await upload(item.file, {
        signal: item.controller.signal,
        onProgress: (progress) => patch(item.id, { progress }),
      })
      if (item.controller.signal.aborted) return
      patch(item.id, { state: "done", progress: 1, result })
      reportFiles()
    } catch {
      if (!item.controller.signal.aborted) patch(item.id, { state: "failed" })
    }
  }

  function add(files: Iterable<File>) {
    let room = maxFiles - latest.current.filter((item) => item.state !== "refused").length
    const added = [...files].map((file): Item => {
      const verdict = checkFile(file, accept, maxMegabytes)
      const reason = verdict === "type" ? "wrongType" : verdict === "size" ? "tooLarge" : room-- > 0 ? undefined : "tooMany"
      return { id: String(lastId.current++), name: file.name, file, state: reason ? "refused" : "sending", reason, progress: 0, controller: new AbortController() }
    })
    update([...latest.current, ...added])
    for (const item of added) if (item.state === "sending") void send(item)
  }

  function retry(item: Item) {
    const again: Item = { ...item, state: "sending", progress: 0, controller: new AbortController() }
    patch(item.id, again)
    void send(again)
  }

  function remove(item: Item) {
    item.controller.abort()
    update(latest.current.filter((other) => other.id !== item.id))
    reportFiles()
    input.current?.focus()
  }

  const message = (item: Item) => (item.state === "refused" ? labels[item.reason ?? "wrongType"] : labels[item.state])

  return (
    <div data-testid={test} className={cn("grid gap-3", className)}>
      <label
        data-testid={testId(test, "drop-area")}
        htmlFor={id}
        className={cn(
          "flex cursor-pointer flex-col items-center gap-1 rounded-xl border border-dashed border-(--field) px-4 py-6 text-center text-sm hover:bg-muted/50 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
          over && "border-primary bg-accent",
          disabled && "pointer-events-none opacity-50"
        )}
        onDragOver={(event) => {
          event.preventDefault()
          setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(event) => {
          event.preventDefault()
          setOver(false)
          if (!disabled) add(event.dataTransfer.files)
        }}
      >
        <Upload aria-hidden className="mb-1 size-5 text-muted-foreground" />
        <span>
          {labels.title} <span className="font-medium underline underline-offset-4">{labels.choose}</span>
        </span>
        <span className="text-muted-foreground">{labels.hint}</span>
        <input
          ref={input}
          id={id}
          type="file"
          data-testid={testId(test, "input")}
          multiple={maxFiles !== 1}
          disabled={disabled}
          accept={accept.join(",")}
          className="sr-only"
          onChange={(event) => {
            add(event.target.files ?? [])
            // Lets the same file be chosen again after it was removed.
            event.target.value = ""
          }}
        />
      </label>
      {items.length > 0 && (
        <ul className="grid gap-2">
          {items.map((item) => {
            const bad = item.state === "failed" || item.state === "refused"
            const Icon = item.state === "done" ? CircleCheck : bad ? CircleX : FileText
            return (
              <li key={item.id} data-testid={testId(test, "file", item.name)} data-state={item.state} className="flex items-center gap-3 rounded-lg border px-3 py-2 text-sm">
                <Icon aria-hidden className={cn("size-4 shrink-0 text-muted-foreground", item.state === "done" && "text-success", bad && "text-danger")} />
                <div className="grid min-w-0 flex-1 gap-1">
                  <span className="truncate font-medium">{item.name}</span>
                  {item.state === "sending" ? (
                    <Progress aria-label={`${labels.sending} ${item.name}`} value={item.progress * 100} />
                  ) : (
                    <span role="status" className={bad ? "text-danger" : "text-muted-foreground"}>
                      {message(item)}
                    </span>
                  )}
                </div>
                {item.state === "failed" && (
                  <Button type="button" variant="ghost" size="icon-sm" data-testid={testId(test, "retry", item.name)} aria-label={labels.retry(item.name)} title={labels.retry(item.name)}
                    disabled={disabled}
                    onClick={(event) => {
                      // This button goes away, and would take the keyboard focus with it.
                      if (event.currentTarget.nextElementSibling instanceof HTMLElement) event.currentTarget.nextElementSibling.focus()
                      retry(item)
                    }}>
                    <RotateCw aria-hidden />
                  </Button>
                )}
                <Button type="button" variant="ghost" size="icon-sm" data-testid={testId(test, "remove", item.name)} aria-label={labels.remove(item.name)} title={labels.remove(item.name)} disabled={disabled} onClick={() => remove(item)}>
                  <X aria-hidden />
                </Button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
