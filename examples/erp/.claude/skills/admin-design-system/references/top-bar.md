# Top bar menus

Two menus for the top bar: the language and the branch.

Item: `top-bar`

## Imports

- `@/components/language-menu`: `LanguageMenuProps`, `LanguageMenu`
- `@/components/branch-picker`: `Branch`, `BranchPickerProps`, `BranchPicker`

## Rules

- Each language is written in that language.
- The chosen branch applies to every page. The server decides which branches a person may see.
- Finding a branch works without tone marks.

## Example: Basic

```tsx
import { useState } from "react"

import { BranchPicker } from "@/components/branch-picker"
import { LanguageMenu } from "@/components/language-menu"
import { uiLabels } from "@/lib/labels"

const LANGUAGES = { vi: "Tiếng Việt", en: "English", ja: "日本語" }
const BRANCHES = [
  { id: "all", name: "Tất cả chi nhánh" },
  { id: "hn", name: "Hà Nội", detail: "18 Phạm Hùng, Nam Từ Liêm" },
  { id: "dn", name: "Đà Nẵng", detail: "30 Bạch Đằng, Hải Châu" },
]

export default function Example() {
  const [language, setLanguage] = useState<keyof typeof LANGUAGES>("vi")
  const [branch, setBranch] = useState("all")
  return (
    <div className="flex flex-wrap gap-2">
      <BranchPicker branches={BRANCHES} value={branch} onChange={setBranch} labels={uiLabels[language].branchPicker} />
      <LanguageMenu languages={LANGUAGES} value={language} onChange={setLanguage} label={uiLabels[language].languageMenu} />
    </div>
  )
}
```

## Props and functions

`?` marks an optional one.

```ts
/** Switches the language of the app, from the top bar. */
<LanguageMenu> {
  value: Code
  onChange: (code: Code) => void
  /** Each language under its own name, whatever the current one is: { vi: "Tiếng Việt", en: "English" }. */
  languages: Record<Code, string>
  label: string
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** Which branch, store or company the whole app is about, from the top bar. */
<BranchPicker> {
  /** Only the branches this person may see: the server decides. An "all branches" entry comes first, if there is one. */
  branches: readonly Branch[]
  value: string
  /** Everything on the page then shows this branch. Keep the choice between visits. */
  onChange: (id: string) => void
  labels: { name: string; search: string; empty: string }
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

interface Branch {
  id: string
  name: string
  /** A code or an address. Found by search too. */
  detail?: string
}
```
