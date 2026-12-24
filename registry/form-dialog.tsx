import { useState, type ReactNode } from "react"

import { ConfirmDialog } from "@/components/confirm-dialog"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { useReturnFocus } from "@/hooks/use-return-focus"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export interface FormDialogProps extends TestIdProps {
  open: boolean
  title: string
  description?: string
  /** The fields, in a FormGrid. */
  children: ReactNode
  /** Something was entered: closing then asks first. */
  dirty?: boolean
  /** While saving: keeps the dialog open and stops a second submit. */
  pending?: boolean
  /** Why saving failed. The dialog stays open and keeps what was entered. */
  error?: string
  /** Checks and saves. The caller closes the dialog when the save has gone through. */
  onSubmit: () => void
  onClose: () => void
  labels: {
    /** A verb and its object: "Thêm nhà cung cấp". */
    submit: string
    cancel: string
    discardTitle: string
    discardBody: string
    discard: string
    keep: string
  }
  className?: string
}

/** For up to about ten fields about one thing, opened from a list or a record. A longer form gets its own page. */
export function FormDialog({ open, title, description, children, dirty = false, pending = false, error, onSubmit, onClose, labels, className, "data-testid": test = "form-dialog" }: FormDialogProps) {
  const returnFocus = useReturnFocus()
  const [asking, setAsking] = useState(false)

  function close() {
    if (pending) return
    if (dirty) setAsking(true)
    else onClose()
  }

  return (
    <>
      <Dialog open={open} onOpenChange={(next) => !next && close()}>
        <DialogContent
          {...returnFocus}
          {...(description ? {} : { "aria-describedby": undefined })}
          showCloseButton={false}
          data-testid={test}
          className={cn("max-h-[calc(100dvh-2rem)] gap-0 overflow-hidden p-0 sm:max-w-xl", className)}
        >
          <form
            noValidate
            aria-busy={pending}
            className="flex max-h-[inherit] min-h-0 flex-col"
            onSubmit={(event) => {
              event.preventDefault()
              // React passes events up through portals, so a form around this dialog would submit too.
              event.stopPropagation()
              if (!pending) onSubmit()
            }}
          >
            <div className="grid gap-1 border-b px-5 py-4">
              <DialogTitle>{title}</DialogTitle>
              {description && <DialogDescription>{description}</DialogDescription>}
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>
            <div className="flex flex-wrap items-center justify-end gap-2 border-t px-5 py-3">
              {error && (
                <p role="alert" data-testid={testId(test, "error")} className="mr-auto text-sm text-danger">
                  {error}
                </p>
              )}
              {/* Not `disabled` while pending: that would drop the keyboard focus. */}
              <Button type="button" variant="outline" data-testid={testId(test, "cancel")} aria-disabled={pending || undefined} className="aria-disabled:cursor-not-allowed aria-disabled:opacity-50" onClick={close}>
                {labels.cancel}
              </Button>
              <Button type="submit" data-testid={testId(test, "submit")} aria-disabled={pending || undefined} className="aria-disabled:cursor-not-allowed aria-disabled:opacity-50">
                {labels.submit}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        data-testid={testId(test, "discard")}
        open={open && asking}
        title={labels.discardTitle}
        description={labels.discardBody}
        labels={{ confirm: labels.discard, cancel: labels.keep }}
        onConfirm={() => {
          setAsking(false)
          onClose()
        }}
        onCancel={() => setAsking(false)}
      />
    </>
  )
}
