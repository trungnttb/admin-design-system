# File upload

Drop or choose files, with progress, retry and removal.

Item: `file-upload`

## Imports

- `@/components/file-upload`: `FileUploadProps`, `FileUpload`
- `@/lib/file-rules`: `FileCheck`, `checkFile`

## Rules

- Say the types and the size limit before anyone picks a file.
- Each file has its own result: one that fails does not stop the others.
- This is only a first check. The server must check type and size again.
- Leaving the page, or a tab that removes the component, cancels what is being sent. To show finished files again keep their ids with their names and pass them as `initial`.

## Example: Basic

```tsx
import { FileUpload } from "@/components/file-upload"
import { uiLabels } from "@/lib/labels"

/** Stands in for the server. A real one sends the file with XMLHttpRequest, because fetch does not report progress, and returns its id. */
function send(file: File, { onProgress, signal }: { onProgress: (ratio: number) => void; signal: AbortSignal }) {
  return new Promise<string>((resolve) => {
    let done = 0
    const timer = setInterval(() => {
      done += 0.2
      onProgress(Math.min(done, 1))
      if (done < 1) return
      clearInterval(timer)
      resolve(file.name)
    }, 150)
    signal.addEventListener("abort", () => clearInterval(timer))
  })
}

const SAVED = [{ id: "bao-gia.pdf", name: "bao-gia.pdf" }]

export default function Example() {
  return (
    <div className="w-full max-w-lg">
      <FileUpload upload={send} initial={SAVED} onChange={() => {}} accept={[".pdf", ".jpg", ".png"]} maxMegabytes={10} labels={{ ...uiLabels.vi.fileUpload, hint: "PDF hoặc ảnh, tối đa 10 MB" }} />
    </div>
  )
}
```

## Props and functions

`?` marks an optional one.

```ts
/** Drop files or choose them. Each one shows its own progress, and can be sent again or taken away. */
<FileUpload> {
  /** Sends one file and returns its id on the server. The server must check type and size again. */
  upload: (file: File, options: { onProgress: (ratio: number) => void; signal: AbortSignal }) => Promise<string>
  /** Files the record already has. Read once, when the field appears. */
  initial?: { id: string; name: string }[] // default []
  /** The ids of every file on the server: the initial ones that were kept, and those sent. */
  onChange: (ids: string[]) => void
  /** True while any file is being sent, so a form can wait before it submits. */
  onBusyChange?: (busy: boolean) => void
  /** Extensions with a dot: [".pdf", ".jpg"]. */
  accept: string[]
  maxMegabytes: number
  /** With 1, only one file can be chosen at a time. */
  maxFiles?: number // default Infinity
  disabled?: boolean // default false
  labels: { title: string; choose: string; hint: string; sending: string; done: string; failed: string; wrongType: string; tooLarge: string; tooMany?: string; retry: (name: string) => string; remove: (name: string) => string }
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** A first check for the user's sake. The name can lie, so the server decides. */
checkFile(file: { name: string; size: number }, accept: string[], maxMegabytes: number): FileCheck

type FileCheck = "ok" | "type" | "size"
```
