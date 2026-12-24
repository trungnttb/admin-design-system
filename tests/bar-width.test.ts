import assert from "node:assert/strict"
import { test } from "node:test"

import { barWidth } from "../registry/bar-width.ts"

test("a bar shows its share, stays visible when small and never runs over", () => {
  assert.equal(barWidth(18, 24), "75%")
  assert.equal(barWidth(1, 3), "33.3%")
  assert.equal(barWidth(1, 100000), "1%")
  assert.equal(barWidth(30, 24), "100%")
})

test("nothing, less than nothing and no maximum give an empty bar", () => {
  for (const [value, max] of [[0, 10], [-5, 10], [5, 0], [NaN, 10]]) assert.equal(barWidth(value, max), "0%")
})
