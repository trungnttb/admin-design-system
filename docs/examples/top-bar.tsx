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
