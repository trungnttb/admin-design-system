import { ImagePlus } from "lucide-react"
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react"

import { Thumbnail } from "@/components/media-card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { checkFile } from "@/lib/file-rules"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export interface ImageUploadProps extends TestIdProps {
  /** The address of the picture, or null without one. */
  value: string | null
  onChange: (address: string | null) => void
  /** Sends the picture and returns its address. The server must check type and size again. */
  upload: (file: File, options: { onProgress: (ratio: number) => void; signal: AbortSignal }) => Promise<string>
  /** Extensions with a dot. */
  accept?: string[]
  maxMegabytes: number
  /** `circle` for a person, `wide` for a cover. */
  shape?: "square" | "circle" | "wide"
  id?: string
  disabled?: boolean
  "aria-invalid"?: boolean
  "aria-describedby"?: string
  labels: {
    /** What the picture is: "Ảnh sản phẩm". */
    name: string
    choose: string
    change: string
    remove: string
    /** What is allowed: "JPG hoặc PNG, tối đa 2 MB". */
    hint: string
    sending: string
    failed: string
    wrongType: string
    tooLarge: string
  }
  className?: string
}

const SHAPES = { square: "size-24 rounded-lg", circle: "size-24 rounded-full", wide: "aspect-video size-auto w-48 rounded-lg" }

/** One picture of a record, seen before it is saved. For several files, or files that are not pictures, use FileUpload. */
export function ImageUpload({ value, onChange, upload, accept = [".jpg", ".jpeg", ".png", ".webp"], maxMegabytes, shape = "square", id, disabled = false, "aria-invalid": invalid, "aria-describedby": describedBy, labels, className, "data-testid": test = "image-upload" }: ImageUploadProps) {
  const own = useId()
  const input = useRef<HTMLInputElement>(null)
  const controller = useRef<AbortController>(null)
  // An upload ends long after the render that started it, and must not report to that render's onChange.
  const latest = useRef(onChange)
  useLayoutEffect(() => {
    latest.current = onChange
  })
  const [sending, setSending] = useState<{ preview: string; progress: number } | null>(null)
  const [problem, setProblem] = useState<"failed" | "wrongType" | "tooLarge" | null>(null)
  const shown = sending?.preview ?? value

  useEffect(() => () => controller.current?.abort(), [])

  async function send(file: File) {
    const verdict = checkFile(file, accept, maxMegabytes)
    if (verdict !== "ok") return setProblem(verdict === "type" ? "wrongType" : "tooLarge")
    controller.current?.abort()
    const mine = (controller.current = new AbortController())
    const preview = URL.createObjectURL(file)
    setProblem(null)
    setSending({ preview, progress: 0 })
    try {
      const address = await upload(file, { signal: mine.signal, onProgress: (progress) => !mine.signal.aborted && setSending({ preview, progress }) })
      if (!mine.signal.aborted) latest.current(address)
    } catch {
      if (!mine.signal.aborted) setProblem("failed")
    } finally {
      if (!mine.signal.aborted) setSending(null)
      URL.revokeObjectURL(preview)
    }
  }

  function remove() {
    controller.current?.abort()
    setSending(null)
    setProblem(null)
    onChange(null)
    input.current?.focus()
  }

  return (
    <div data-testid={test} className={cn("flex flex-wrap items-center gap-4 text-sm", className)}>
      <Thumbnail data-testid={testId(test, "preview")} src={shown ?? undefined} alt={shown ? labels.name : ""} icon={ImagePlus} className={cn(SHAPES[shape], !shown && "border-dashed border-input", invalid && "border-destructive")} />
      <div className="grid min-w-0 flex-1 basis-48 gap-2">
        <div className="flex flex-wrap gap-2">
          <input
            ref={input}
            id={id ?? own}
            type="file"
            data-testid={testId(test, "input")}
            aria-label={`${shown ? labels.change : labels.choose}: ${labels.name}`}
            aria-describedby={[`${own}-hint`, describedBy].filter(Boolean).join(" ")}
            aria-invalid={invalid}
            accept={accept.join(",")}
            disabled={disabled}
            className="peer sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0]
              if (file) void send(file)
              // Lets the same picture be chosen again after it was removed.
              event.target.value = ""
            }}
          />
          <Button asChild variant="outline" className="cursor-pointer peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring peer-disabled:pointer-events-none peer-disabled:opacity-50">
            <label htmlFor={id ?? own} data-testid={testId(test, "choose")}>{shown ? labels.change : labels.choose}</label>
          </Button>
          {shown && (
            <Button type="button" variant="ghost" data-testid={testId(test, "remove")} aria-label={`${labels.remove}: ${labels.name}`} disabled={disabled} onClick={remove}>
              {labels.remove}
            </Button>
          )}
        </div>
        {sending ? (
          <Progress aria-label={`${labels.sending} ${labels.name}`} value={sending.progress * 100} className="max-w-48" />
        ) : (
          problem && (
            <p role="alert" data-testid={testId(test, "error")} className="text-danger">
              {labels[problem]}
            </p>
          )
        )}
        <p id={`${own}-hint`} className="text-muted-foreground">
          {labels.hint}
        </p>
      </div>
    </div>
  )
}
