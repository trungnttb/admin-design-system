export interface TestIdProps {
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  "data-testid"?: string
}

/** testId("orders", "row", "PO 1042") is "orders-row-PO-1042". Parts are ids, never labels: a label changes with the language. */
export const testId = (root: string, ...parts: (string | number)[]) =>
  [root, ...parts.map((part) => String(part).replace(/[^\p{L}\p{N}_.]+/gu, "-").replace(/^-+|-+$/g, "") || "root")].join("-")
