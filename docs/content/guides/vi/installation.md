## Cần có

React 19, Tailwind CSS v4 và shadcn/ui bản dùng Base UI. Dự án đang dùng shadcn/ui bản Radix thì chuyển sang Base UI trước, xem [Cập nhật bản mới](/docs/updating). Dự án mới thì chạy:

```bash
npx shadcn@latest init -t vite -b base
```

## Cài phần khởi đầu

`starter` gồm những thứ app nào cũng cần: khung trang, bảng, bộ lọc, form, thông báo và bộ nhãn tiếng Việt, tiếng Anh, tiếng Nhật. Chạy trong thư mục dự án:

```bash
npx shadcn@latest add https://trungnttb.github.io/admin-design-system/r/starter.json --overwrite
```

Nếu không có `--overwrite`, gặp file đã tồn tại, lệnh sẽ dừng lại hỏi có ghi đè không. Lệnh trên luôn cài bản phát hành mới nhất. Muốn dùng bản khác, xem [Cài một bản cũ hơn](/docs/updating#cai-mot-ban-cu-hon).

## Chọn giao diện cho dự án

Tạo `src/appearance-config.ts`:

```ts
import type { AppearanceConfig } from "@/lib/appearance"

export const appearanceConfig: AppearanceConfig = {
  storageKey: "hr.appearance",
  defaults: { preset: "blue", ground: "tinted" },
}
```

`storageKey` là khóa trong localStorage. Các app chạy cùng domain và port dùng chung localStorage, nên mỗi app phải có khóa riêng, nếu không app này sẽ lấy nhầm lựa chọn của app kia.

## Gắn vào app

Trong `src/main.tsx`, gọi `applyAppearance` trước khi render. Thiếu bước này, trang hiện màu mặc định trong chốc lát rồi mới đổi sang màu đã chọn:

```tsx
import { createRoot } from "react-dom/client"

import { AppToaster } from "@/components/app-toaster"
import { AppearanceProvider } from "@/components/appearance-provider"
import { TooltipProvider } from "@/components/ui/tooltip"
import { applyAppearance, loadAppearance } from "@/lib/appearance"
import { uiLabels } from "@/lib/labels"

import App from "./App"
import { appearanceConfig } from "./appearance-config"
import "./index.css"

applyAppearance(loadAppearance(appearanceConfig))

createRoot(document.getElementById("root")!).render(
  <AppearanceProvider config={appearanceConfig}>
    <TooltipProvider>
      <App />
      <AppToaster labels={uiLabels.vi.toaster} />
    </TooltipProvider>
  </AppearanceProvider>
)
```

Sau đó dựng khung trang bằng [App shell](/components/app-shell).

## Cài thêm từng component

Mỗi trang component có sẵn lệnh cài. Ví dụ với biểu đồ:

```bash
npx shadcn@latest add https://trungnttb.github.io/admin-design-system/r/charts.json --overwrite
```

## Cài tài liệu cho AI

Nếu bạn dùng Claude Code, cài thêm `ai.json` để nó biết các component này. Xem [Dùng với AI](/docs/ai).
