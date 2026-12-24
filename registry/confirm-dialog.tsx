import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { useReturnFocus } from "@/hooks/use-return-focus"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export interface ConfirmDialogProps extends TestIdProps {
  open: boolean
  title: string
  /** What will be lost or changed. */
  description: string
  /** Verbs that say what each button does, not "Yes" and "No". */
  labels: { confirm: string; cancel: string }
  /** "danger" for deleting something. */
  tone?: "default" | "danger"
  /** While the step runs: keeps the dialog open and stops a second click. */
  pending?: boolean
  /** The step failed: what to do next. The dialog stays open. */
  error?: string
  /** Does the step. The caller closes the dialog, at once or when the step has finished. */
  onConfirm: () => void
  onCancel: () => void
  className?: string
}

/** Only for steps that cannot be undone. When undo is possible, act at once and offer it. */
export function ConfirmDialog({ open, title, description, labels, tone = "default", pending = false, error, onConfirm, onCancel, className, "data-testid": test = "confirm-dialog" }: ConfirmDialogProps) {
  const returnFocus = useReturnFocus()
  return (
    <AlertDialog open={open} onOpenChange={(next) => !next && !pending && onCancel()}>
      <AlertDialogContent {...returnFocus} data-testid={test} className={className}>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        {error && (
          <p role="alert" data-testid={testId(test, "error")} className="text-sm text-danger">
            {error}
          </p>
        )}
        <AlertDialogFooter>
          {/* Not `disabled` while pending: that would drop the keyboard focus. */}
          <AlertDialogCancel data-testid={testId(test, "cancel")} aria-disabled={pending || undefined} className="aria-disabled:cursor-not-allowed aria-disabled:opacity-50">{labels.cancel}</AlertDialogCancel>
          <AlertDialogAction
            data-testid={testId(test, "confirm")}
            aria-disabled={pending || undefined}
            aria-busy={pending}
            className={cn("aria-disabled:cursor-not-allowed aria-disabled:opacity-50", tone === "danger" && "bg-danger text-background hover:bg-danger/90")}
            onClick={(event) => {
              // Radix would close the dialog here, which reports a cancel right after the confirm.
              event.preventDefault()
              if (!pending) onConfirm()
            }}
          >
            {labels.confirm}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
