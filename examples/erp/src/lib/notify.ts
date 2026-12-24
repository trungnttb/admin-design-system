import { toast } from "sonner"

interface Action {
  label: string
  onClick: () => void
}

/** Long enough to read the message and still reach the Undo button. */
const WITH_ACTION_MS = 8000

export const notify = {
  /** Something finished. Pass an action to offer undo. */
  success: (message: string, action?: Action) =>
    toast.success(message, { testId: "toast-success", action, duration: action ? WITH_ACTION_MS : undefined }),
  info: (message: string, action?: Action) => toast.info(message, { testId: "toast-info", action, duration: action ? WITH_ACTION_MS : undefined }),
  /** Stays until closed: an error that disappears by itself is easy to miss. */
  error: (message: string, options: { description?: string; action?: Action } = {}) =>
    toast.error(message, { testId: "toast-error", ...options, duration: Infinity, closeButton: true }),
}
