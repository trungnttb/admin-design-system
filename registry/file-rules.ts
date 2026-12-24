export type FileCheck = "ok" | "type" | "size"

/** A first check for the user's sake. The name can lie, so the server decides. */
export function checkFile(file: { name: string; size: number }, accept: string[], maxMegabytes: number): FileCheck {
  const name = file.name.toLowerCase()
  if (!accept.some((extension) => name.endsWith(extension.toLowerCase()))) return "type"
  return file.size > maxMegabytes * 1024 * 1024 ? "size" : "ok"
}
