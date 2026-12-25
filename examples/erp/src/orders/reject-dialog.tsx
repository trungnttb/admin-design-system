import { useId, useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useReturnFocus } from "@/hooks/use-return-focus"
import { useI18n } from "@/i18n/use-i18n"

import { useOrders } from "./use-orders"

interface Props {
  codes: string[]
  open: boolean
  onOpenChange: (open: boolean) => void
  onDone?: () => void
}

export function RejectDialog({ codes, open, onOpenChange, onDone }: Props) {
  const returnFocus = useReturnFocus()
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent {...returnFocus} showCloseButton={false}>
        <RejectForm
          codes={codes}
          onClose={() => onOpenChange(false)}
          onDone={onDone}
        />
      </DialogContent>
    </Dialog>
  )
}

function RejectForm({
  codes,
  onClose,
  onDone,
}: {
  codes: string[]
  onClose: () => void
  onDone?: () => void
}) {
  const { t } = useI18n()
  const { reject } = useOrders()
  const [reason, setReason] = useState("")
  const [invalid, setInvalid] = useState(false)
  const id = useId()

  return (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        if (!reason.trim()) {
          setInvalid(true)
          document.getElementById(id)?.focus()
          return
        }
        reject(codes, reason.trim())
        onClose()
        onDone?.()
      }}
    >
      <DialogHeader>
        <DialogTitle>{t("reject.title")}</DialogTitle>
        <DialogDescription>
          {t("reject.description", { codes: codes.join(", ") })}
        </DialogDescription>
      </DialogHeader>
      <div className="grid gap-2">
        <Label htmlFor={id}>{t("reject.reason")}</Label>
        <Textarea
          data-testid="reject-reason"
          id={id}
          value={reason}
          aria-invalid={invalid}
          aria-describedby={invalid ? `${id}-error` : undefined}
          onChange={(event) => {
            setReason(event.target.value)
            setInvalid(false)
          }}
        />
        {invalid && (
          <p id={`${id}-error`} className="text-sm text-danger">
            {t("reject.required")}
          </p>
        )}
      </div>
      <DialogFooter>
        <Button
          data-testid="reject-cancel"
          type="button"
          variant="outline"
          onClick={onClose}
        >
          {t("common.cancel")}
        </Button>
        <Button data-testid="reject-submit" data-agent-confirm="" type="submit">
          {codes.length > 1
            ? t("orders.rejectCount", { count: codes.length })
            : t("orders.reject")}
        </Button>
      </DialogFooter>
    </form>
  )
}
