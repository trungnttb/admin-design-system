/** Pretends to send a file, and keeps nothing. Replace with a request to the server, which returns the file's id. */
export function sampleUpload(
  file: File,
  {
    onProgress,
    signal,
  }: { onProgress: (ratio: number) => void; signal: AbortSignal }
) {
  return new Promise<string>((resolve) => {
    let done = 0
    const timer = setInterval(() => {
      done = Math.min(1, done + 0.2)
      onProgress(done)
      if (done < 1) return
      clearInterval(timer)
      resolve(file.name)
    }, 100)
    signal.addEventListener("abort", () => clearInterval(timer))
  })
}
