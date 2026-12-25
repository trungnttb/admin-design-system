import { Ellipsis, Plus } from "lucide-react"
import { useEffect, useRef, useState, type ReactNode } from "react"

import { DragGhost, moveGhost } from "@/components/drag-ghost"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { startPointerDrag } from "@/lib/pointer-drag"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export interface KanbanColumn {
  id: string
  label: string
}

export interface KanbanProps<Card> extends TestIdProps {
  label: string
  columns: KanbanColumn[]
  cards: Card[]
  cardId: (card: Card) => string
  cardName: (card: Card) => string
  columnOf: (card: Card) => string
  renderCard: (card: Card) => ReactNode
  onMove: (id: string, column: string) => void
  /** Leave out to allow every move. */
  canMove?: (card: Card, column: string) => boolean
  /** Puts a button for a new card at the top of each column. */
  onAdd?: (columnId: string) => void
  labels: {
    actions: (name: string) => string
    moveTo: string
    empty: string
    /** Needed with onAdd. */
    add?: (column: string) => string
    /** Read out after a move. */
    moved: (name: string, column: string) => string
  }
  className?: string
}

/** Work that moves between a few stages. Drag a card, or use its menu, which also works by keyboard and touch. */
export function Kanban<Card>({ label, columns, cards, cardId, cardName, columnOf, renderCard, onMove, canMove = () => true, onAdd, labels, className, "data-testid": test = "kanban" }: KanbanProps<Card>) {
  const [drag, setDrag] = useState<{ card: Card; start: { x: number; y: number }; offset: { x: number; y: number }; width: number } | null>(null)
  const [over, setOver] = useState<string | null>(null)
  const ghost = useRef<HTMLDivElement>(null)
  const [announcement, setAnnouncement] = useState("")
  const root = useRef<HTMLElement>(null)
  const refocus = useRef<{ id: string; column: string } | null>(null)
  const allowed = (card: Card, column: string) => columnOf(card) !== column && canMove(card, column)

  function move(card: Card, column: KanbanColumn) {
    onMove(cardId(card), column.id)
    setAnnouncement(labels.moved(cardName(card), column.label))
  }

  // A card moved from its menu is drawn anew in the other column, which would drop the keyboard user's place.
  // Runs after every render because the caller may move the card later, once the server has agreed.
  useEffect(() => {
    if (!refocus.current) return
    const { id, column } = refocus.current
    const card = root.current?.querySelector<HTMLElement>(`[data-column="${CSS.escape(column)}"] [data-card="${CSS.escape(id)}"]`)
    if (!card) return
    refocus.current = null
    // Someone went on elsewhere before the card moved.
    if (document.activeElement !== document.body && !root.current?.contains(document.activeElement)) return
    const menu = card.querySelector<HTMLElement>("[data-card-menu]") ?? card
    menu.focus()
  })

  return (
    <section ref={root} onPointerDownCapture={() => (refocus.current = null)} onKeyDownCapture={() => (refocus.current = null)} aria-label={label} data-testid={test} tabIndex={0} className={cn("relative overflow-x-auto pb-2 focus-visible:outline-2 focus-visible:outline-ring", className)}>
      <p role="status" className="sr-only">
        {announcement}
      </p>
      <div className="flex min-w-max gap-3">
        {columns.map((column) => {
          const inColumn = cards.filter((card) => columnOf(card) === column.id)
          const target = drag !== null && allowed(drag.card, column.id)
          const home = drag !== null && columnOf(drag.card) === column.id
          return (
            <section
              key={column.id}
              aria-label={column.label}
              data-column={column.id}
              data-testid={testId(test, "column", column.id)}
              className={cn(
                "flex w-72 flex-col gap-2 rounded-xl bg-muted p-2 outline-2 -outline-offset-2 outline-transparent transition-colors duration-150",
                target && "outline-primary/40 outline-dashed",
                target && over === column.id && "bg-primary/10 outline-primary outline-solid",
                drag && !target && !home && "opacity-50"
              )}
            >
              <div className="flex min-h-8 items-center justify-between pl-2">
                <h2 className="flex items-center gap-2 text-sm font-medium">
                  {column.label}
                  <span className="font-normal text-muted-foreground tabular-nums">{inColumn.length}</span>
                </h2>
                {onAdd && (
                  <Button type="button" variant="ghost" size="icon-sm" data-testid={testId(test, "add", column.id)} aria-label={labels.add?.(column.label)} title={labels.add?.(column.label)} onClick={() => onAdd(column.id)}>
                    <Plus aria-hidden />
                  </Button>
                )}
              </div>
              <ul className="grid content-start gap-2">
                {inColumn.map((card) => {
                  const targets = columns.filter((other) => allowed(card, other.id))
                  return (
                    <li
                      key={cardId(card)}
                      data-card={cardId(card)}
                      data-testid={testId(test, "card", cardId(card))}
                      tabIndex={-1}
                      data-movable={targets.length > 0 || undefined}
                      className={cn("relative rounded-lg border bg-card p-3 pr-10 text-sm text-card-foreground", targets.length > 0 && "cursor-grab hover:border-ring", drag !== null && cardId(drag.card) === cardId(card) && "border-dashed opacity-40")}
                      onPointerDown={(event) => {
                        // The menu is drawn elsewhere on the page, but React passes its events up to the card.
                        const from = event.target as Element
                        if (!event.currentTarget.contains(from) || from.closest("[data-card-menu]")) return
                        // A finger scrolls the board; on a touch screen cards move from their menu.
                        if (targets.length === 0 || event.pointerType === "touch") return
                        const box = event.currentTarget.getBoundingClientRect()
                        const offset = { x: box.left - event.clientX, y: box.top - event.clientY }
                        let target: string | null = null
                        startPointerDrag(event, {
                          scroller: root.current,
                          onStart: (x, y) => setDrag({ card, start: { x, y }, offset, width: box.width }),
                          onMove: (x, y) => {
                            moveGhost(ghost.current, x, y)
                            const id = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-column]")?.dataset.column
                            target = id !== undefined && allowed(card, id) ? id : null
                            setOver(target)
                            return target !== null || id === columnOf(card)
                          },
                          onDrop: () => {
                            setDrag(null)
                            setOver(null)
                            const column = columns.find((item) => item.id === target)
                            if (column) move(card, column)
                          },
                          onCancel: () => {
                            setDrag(null)
                            setOver(null)
                          },
                        })
                      }}
                    >
                      {renderCard(card)}
                      {targets.length > 0 && (
                        <DropdownMenu>
                          <DropdownMenuTrigger render={<Button type="button" variant="ghost" size="icon-sm" data-card-menu data-testid={testId(test, "actions", cardId(card))} className="absolute top-2 right-2" aria-label={labels.actions(cardName(card))} />}>
                            <Ellipsis aria-hidden />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="min-w-44">
                            <DropdownMenuGroup>
                              <DropdownMenuLabel>{labels.moveTo}</DropdownMenuLabel>
                              {targets.map((other) => (
                                <DropdownMenuItem
                                  key={other.id}
                                  data-testid={testId(test, "move", cardId(card), other.id)}
                                  onClick={() => {
                                    refocus.current = { id: cardId(card), column: other.id }
                                    move(card, other)
                                  }}
                                >
                                  {other.label}
                                </DropdownMenuItem>
                              ))}
                            </DropdownMenuGroup>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </li>
                  )
                })}
              </ul>
              {inColumn.length === 0 && <p className="px-2 py-6 text-center text-sm text-muted-foreground">{labels.empty}</p>}
            </section>
          )
        })}
      </div>
      {drag && (
        <DragGhost ref={ghost} start={drag.start} offset={drag.offset} width={drag.width} className="rotate-2 p-3 pr-10">
          {renderCard(drag.card)}
        </DragGhost>
      )}
    </section>
  )
}
