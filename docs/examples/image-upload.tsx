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
