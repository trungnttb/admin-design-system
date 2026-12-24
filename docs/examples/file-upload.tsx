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
