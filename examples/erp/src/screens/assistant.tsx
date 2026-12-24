import { Bot, Copy, SquarePen } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { ChatComposer, ChatMessage, ChatThread } from "@/components/chat"
import { SelectInput } from "@/components/select-input"
import { Button } from "@/components/ui/button"
import { notify } from "@/lib/notify"

import { useApp, useText } from "@/app/context"
import { shellText } from "@/app/shell-text"
import { workText } from "./text/work"

interface Turn {
  id: number
  question: string
  answer: string
}

const WORDS_PER_STEP = 3
const STEP_MS = 60

/** Writes a prepared answer bit by bit, the way a connected model would. */
export function AssistantPage() {
  const t = useText(workText)
  const { pages } = useText(shellText)
  const { ui } = useApp()
  const [turns, setTurns] = useState<Turn[]>([])
  const [style, setStyle] = useState("balanced")
  const [busy, setBusy] = useState(false)
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined)
  useEffect(() => () => clearInterval(timer.current), [])

  function stop() {
    clearInterval(timer.current)
    setBusy(false)
  }

  function ask(question: string) {
    const known = t.suggestions.indexOf(question)
    const words =
      t.answers[known >= 0 ? known : t.answers.length - 1].split(/(?<=\s)/)
    const id = turns.length
    setTurns([...turns, { id, question, answer: "" }])
    setBusy(true)
    let written = 0
    timer.current = setInterval(() => {
      written += WORDS_PER_STEP
      const answer = words.slice(0, written).join("")
      setTurns((all) =>
        all.map((turn) => (turn.id === id ? { ...turn, answer } : turn))
      )
      if (written >= words.length) stop()
    }, STEP_MS)
  }

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text)
      notify.success(t.copied)
    } catch {
      notify.error(t.copyFailed)
    }
  }

  const last = turns[turns.length - 1]
  return (
    <div className="mx-auto flex h-[calc(100dvh-7rem)] min-h-112 max-w-3xl flex-col">
      <header className="flex min-h-8 items-center justify-between gap-2">
        <h1 className={turns.length === 0 ? "sr-only" : "font-medium"}>
          {pages["/assistant"]}
        </h1>
        {turns.length > 0 && (
          <Button
            data-testid="assistant-new-chat"
            variant="ghost"
            onClick={() => {
              stop()
              setTurns([])
            }}
          >
            <SquarePen aria-hidden data-icon="inline-start" />
            {t.newChat}
          </Button>
        )}
      </header>
      {turns.length === 0 ? (
        <div className="grid flex-1 place-content-center gap-6 py-6">
          <div className="grid justify-items-center gap-1.5 text-center">
            <span className="mb-2 grid size-12 place-items-center rounded-full bg-muted">
              <Bot aria-hidden className="size-6" />
            </span>
            <h2 className="text-2xl font-semibold tracking-tight">
              {t.askTitle}
            </h2>
            <p className="text-sm text-muted-foreground">{t.askHint}</p>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {t.suggestions.map((question, index) => (
              <button
                data-testid={`assistant-question-${index}`}
                key={question}
                type="button"
                className="rounded-xl border bg-card p-3 text-left text-sm transition-colors hover:border-ring focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                onClick={() => ask(question)}
              >
                {question}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <ChatThread
          label={pages["/assistant"]}
          latest={`${turns.length}-${last.answer.length}`}
          className="px-0"
        >
          {turns.map((turn) => (
            <div key={turn.id} className="grid gap-4">
              <ChatMessage author={t.me} own>
                {turn.question}
              </ChatMessage>
              <ChatMessage
                plain
                author={t.assistant}
                avatar={
                  <span
                    aria-hidden
                    className="grid size-8 shrink-0 place-items-center rounded-full bg-muted"
                  >
                    <Bot className="size-4" />
                  </span>
                }
                actions={
                  !(busy && turn.id === last.id) && (
                    <Button
                      data-testid={`assistant-copy-${turn.id}`}
                      variant="ghost"
                      size="icon-sm"
                      aria-label={t.copy}
                      title={t.copy}
                      onClick={() => void copy(turn.answer)}
                    >
                      <Copy aria-hidden />
                    </Button>
                  )
                }
              >
                {turn.answer || (busy ? "…" : t.stopped)}
              </ChatMessage>
            </div>
          ))}
        </ChatThread>
      )}
      <ChatComposer
        placeholder={t.ask}
        busy={busy}
        onSend={ask}
        onStop={stop}
        labels={ui.chat}
        tools={
          <SelectInput
            data-testid="assistant-style"
            aria-label={t.style}
            className="w-auto border-0 shadow-none"
            value={style}
            onChange={setStyle}
            options={(["short", "balanced", "detailed"] as const).map(
              (name) => ({ value: name, label: t.styles[name] })
            )}
          />
        }
      />
      <p className="pt-2 text-center text-xs text-muted-foreground">
        {t.sampleNote}
      </p>
    </div>
  )
}
