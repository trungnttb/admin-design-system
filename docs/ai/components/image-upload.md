# Image upload

One picture for a record, seen at once, with progress, change and remove.

Item: `image-upload`

## Imports

- `@/components/image-upload`: `ImageUploadProps`, `ImageUpload`

## Rules

- For one picture: a portrait, a product, a cover. For several files use File upload.
- Say the types and the size limit in `hint`, before anyone chooses.
- This is only a first check. The server must check type and size again.

## Example: Basic

```tsx
import { useState } from "react"

import { ImageUpload } from "@/components/image-upload"
import { uiLabels } from "@/lib/labels"

/** Stands in for the request to your server, which answers with the address of the saved picture. */
async function upload(file: File, { onProgress, signal }: { onProgress: (ratio: number) => void; signal: AbortSignal }) {
  for (const ratio of [0.3, 0.7, 1]) {
    await new Promise((resolve) => setTimeout(resolve, 200))
    signal.throwIfAborted()
    onProgress(ratio)
  }
  return URL.createObjectURL(file)
}

export default function Example() {
  const [image, setImage] = useState<string | null>(null)
  return <ImageUpload value={image} onChange={setImage} upload={upload} maxMegabytes={2} accept={[".jpg", ".jpeg", ".png"]} labels={{ ...uiLabels.vi.imageUpload, name: "Ảnh sản phẩm", hint: "JPG hoặc PNG, tối đa 2 MB" }} />
}
```

## Props and functions

`?` marks an optional one.

```ts
/** One picture of a record, seen before it is saved. For several files, or files that are not pictures, use FileUpload. */
<ImageUpload> {
  /** The address of the picture, or null without one. */
  value: string | null
  onChange: (address: string | null) => void
  /** Sends the picture and returns its address. The server must check type and size again. */
  upload: (file: File, options: { onProgress: (ratio: number) => void; signal: AbortSignal }) => Promise<string>
  /** Extensions with a dot. */
  accept?: string[] // default [".jpg", ".jpeg", ".png", ".webp"]
  maxMegabytes: number
  /** `circle` for a person, `wide` for a cover. */
  shape?: "square" | "circle" | "wide" // default "square"
  id?: string
  disabled?: boolean // default false
  aria-invalid?: boolean
  aria-describedby?: string
  labels: { name: string; choose: string; change: string; remove: string; hint: string; sending: string; failed: string; wrongType: string; tooLarge: string }
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}
```
