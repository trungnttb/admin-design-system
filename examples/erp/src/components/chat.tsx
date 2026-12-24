import { ArrowUp, Square } from "lucide-react"
import { useEffect, useRef, useState, type ReactNode } from "react"

import { PersonAvatar } from "@/components/person"
import { Button } from "@/components/ui/button"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export interface ChatThreadProps extends TestIdProps {
  label: string
  children: ReactNode
  /** Changes when a message is added or grows, so the newest one stays in view. */
  latest: string | number
  className?: string
}

/** The messages of one conversation, oldest first. Follows new ones, unless the reader has scrolled up. */
export function ChatThread({ label, children, latest, className, "data-testid": test = "chat-thread" }: ChatThreadProps) {
  const box = useRef<HTMLDivElement>(null)
  const following = useRef(true)
  useEffect(() => {
    if (following.current && box.current) box.current.scrollTop = box.current.scrollHeight
  }, [latest])
  return (
    <div
      ref={box}
      role="log"
      data-testid={test}
      aria-label={label}
      tabIndex={0}
      className={cn("min-h-0 flex-1 overflow-y-auto p-4 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring", className)}
      onScroll={({ currentTarget: { scrollHeight, scrollTop, clientHeight } }) => {
        following.current = scrollHeight - scrollTop - clientHeight < 40
      }}
    >
      <div className="flex min-h-full flex-col justify-end gap-4">{children}</div>
    </div>
  )
}

export function ChatDay({ children, className, "data-testid": test = "chat-day" }: { children: ReactNode; className?: string } & TestIdProps) {
  return <p data-testid={test} className={cn("self-center rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground", className)}>{children}</p>
}

export interface ChatMessageProps extends TestIdProps {
  author: string
  time?: string
  /** Written by the person looking at it: at the right, without a name. */
  own?: boolean
  /** Replaces the initials, for an assistant or an app. */
  avatar?: ReactNode
  /** Without a coloured ground, for long answers and cards. */
  plain?: boolean
  children: ReactNode
  /** Under the message: copy, try again. */
  actions?: ReactNode
  className?: string
}

export function ChatMessage({ author, time, own = false, avatar, plain = false, children, actions, className, "data-testid": test = "chat-message" }: ChatMessageProps) {
  return (
    <article data-testid={test} className={cn("flex w-full gap-3 text-sm", own && "justify-end", className)}>
      {!own && (avatar ?? <PersonAvatar name={author} />)}
      <div className={cn("grid min-w-0 gap-1", own ? "max-w-[80%] justify-items-end" : plain ? "flex-1" : "max-w-[80%] justify-items-start")}>
        <p className={cn("flex flex-wrap items-baseline gap-x-2", own && "sr-only")}>
          <span className="font-medium">{author}</span>
          {time && <span className="text-xs text-muted-foreground tabular-nums">{time}</span>}
        </p>
        <div className={cn("max-w-full break-words whitespace-pre-line", !plain && "rounded-xl px-3 py-2", !plain && (own ? "bg-primary text-primary-foreground" : "bg-muted"))}>{children}</div>
        {own && time && (
          <p aria-hidden className="text-xs text-muted-foreground tabular-nums">
            {time}
          </p>
        )}
        {actions && <div className="flex gap-1">{actions}</div>}
      </div>
    </article>
  )
}

export interface ChatComposerProps extends TestIdProps {
  /** "Nhắn cho Lê Quang Huy". Also the box's name. */
  placeholder: string
  onSend: (text: string) => void
  /** While an answer is being written: the button stops it. */
  onStop?: () => void
  busy?: boolean
  /** Beside the send button: attach a file, choose a model. */
  tools?: ReactNode
  labels: { send: string; stop?: string }
  className?: string
}

/** Enter sends, Shift+Enter starts a new line. */
export function ChatComposer({ placeholder, onSend, onStop, busy = false, tools, labels, className, "data-testid": test = "chat-composer" }: ChatComposerProps) {
  const [text, setText] = useState("")
  function send() {
    if (busy || !text.trim()) return
    onSend(text.trim())
    setText("")
  }
  return (
    <form
      data-testid={test}
      className={cn("rounded-xl border border-(--field) bg-card p-2 focus-within:border-ring", className)}
      onSubmit={(event) => {
        event.preventDefault()
        send()
      }}
    >
      <textarea
        data-testid={testId(test, "input")}
        aria-label={placeholder}
        placeholder={placeholder}
        rows={1}
        value={text}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          // While an input method is still composing a letter, Enter only confirms it.
          if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return
          event.preventDefault()
          send()
        }}
        className="field-sizing-content max-h-40 min-h-9 w-full resize-none bg-transparent px-2 py-1.5 text-sm outline-none placeholder:text-muted-foreground"
      />
      <div className="flex items-center gap-1">
        {tools}
        {busy && onStop ? (
          <Button type="button" size="icon" className="ml-auto" data-testid={testId(test, "stop")} aria-label={labels.stop} title={labels.stop}
            onClick={(event) => {
              // Once stopped it is the send button, and the browser would submit what is typed.
              event.preventDefault()
              onStop()
            }}
          >
            <Square aria-hidden />
          </Button>
        ) : (
          // Not `disabled`: sending empties the box, which would drop the keyboard focus.
          <Button type="submit" size="icon" className="ml-auto aria-disabled:cursor-not-allowed aria-disabled:opacity-50" data-testid={testId(test, "send")} aria-label={labels.send} title={labels.send} aria-disabled={busy || !text.trim() || undefined}>
            <ArrowUp aria-hidden />
          </Button>
        )}
      </div>
    </form>
  )
}
