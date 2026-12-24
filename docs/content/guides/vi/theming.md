Mọi màu trong component đều lấy từ biến CSS. Đổi gam màu hoặc chuyển sáng tối là đổi giá trị các biến đó, component không phải sửa.

## Mặc định và những gì người dùng được chọn

Khai báo trong `src/appearance-config.ts`:

```ts
export const appearanceConfig: AppearanceConfig = {
  storageKey: "erp.appearance",
  defaults: { style: "macos", preset: "blue" },
  presets: ["neutral", "blue", "coffee", "midnight"],
}
```

| Tùy chọn | Giá trị |
| --- | --- |
| `style` | `default`, `macos` |
| `preset` | `brand`, `neutral`, `teal`, `blue`, `plum`, `forest`, `amber`, `coffee`, `midnight` |
| `mode` | `light`, `dark`, `system` |
| `ground` | `plain`: nền trang cùng màu với thẻ. `tinted`: nền xám, thẻ trắng. Chỉ có tác dụng ở kiểu Mặc định |
| `glass`, `motion` | `on`, `off`. Chỉ có tác dụng ở kiểu macOS |
| `font` | `inter`, `be-vietnam-pro`, `ibm-plex-sans` |
| `scale` | `sm`, `md`, `lg` |
| `radius` | `none`, `sm`, `md`, `lg` |
| `density` | `comfortable`, `compact` |
| `layout` | `centered`, `full` |
| `navbar` | `sticky`, `floating`, `static` |
| `sidebarVariant` | `sidebar`, `inset`, `floating` |
| `sidebarMode` | `expanded`, `icon`, `hidden` |

`coffee` và `midnight` đổi cả nền, viền và màu chữ. Các gam còn lại chủ yếu đổi màu chính.

## Dùng màu thương hiệu

Đặt ba biến trong `index.css` của dự án, rồi thêm `"brand"` vào `presets`:

```css
:root {
  --brand: oklch(0.5 0.14 35);
  --brand-dark: oklch(0.78 0.12 40);
  --brand-hue: 35;
}
```

`--brand` cần đạt tương phản 4,5:1 với màu trắng để đọc được chữ trên nút. `--brand-dark` dùng ở chế độ tối, nên phải sáng hơn `--brand`. `--brand-hue` là giá trị hue từ 0 đến 360, để các màu nền hơi ngả theo màu thương hiệu.

Muốn app mở lên đã dùng màu này thì đặt thêm `defaults.preset` là `"brand"`.

Cần khai báo đủ cả ba. Thiếu `--brand-hue` thì các màu nền hơi ngả xanh dương, thiếu `--brand` thì màu chính là đen.

Mỗi dự án chỉ khai báo được một gam màu riêng, tên là `brand`. Các gam còn lại có sẵn trong design system: muốn thêm gam mới thì thêm trong design system, không thêm trong dự án.

## Đổi một biến màu

Viết trong `index.css` của dự án, có `!important`, cho cả chế độ sáng và tối:

```css
:root {
  --success: oklch(0.45 0.13 150) !important;
  --border: oklch(0.88 0.01 250) !important;
}
.dark {
  --success: oklch(0.84 0.14 150) !important;
  --border: oklch(1 0 0 / 14%) !important;
}
```

Thiếu `!important` thì màu không đổi. Lý do: design system khai báo biến bằng selector có độ ưu tiên cao hơn `:root`, để khối `:root` mà shadcn tạo sẵn trong cùng file không ghi đè được. Nếu bạn đổi `--radius` hoặc `--row-height`, lựa chọn của người dùng trong Theme Customizer cũng mất tác dụng, nên ẩn các mục đó bằng `hide`.

Chữ cần tương phản 4,5:1 với nền, viền ô nhập (`--field`) cần 3:1. Không có kiểm tra tự động nào cho màu do dự án tự đặt.

Muốn dùng font riêng thì import font đó, rồi đặt biến theo cách tương tự:

```css
:root { --app-font: "Source Sans 3 Variable" !important; }
```

## Dùng màu trong code của dự án

Dùng class theo tên biến, không viết mã màu trực tiếp:

```tsx
<p className="text-muted-foreground">Cập nhật 5 phút trước</p>
<div className="rounded-xl border bg-card p-4">…</div>
```

- `primary` dành cho nút chính và mục đang chọn. Những chỗ còn lại chỉ dùng màu nền, màu chữ và màu viền.
- `success`, `warning`, `danger`, `neutral` dành cho trạng thái và không đổi theo gam màu. `neutral` ở đây là màu trạng thái, không phải gam màu cùng tên.
- `chart-1` là số thực tế, `chart-2` là mốc để so. Các nhóm khác nhau dùng `series-1` đến `series-5`.

## Kiểu macOS

Nút bo tròn hai đầu, menu có nền trong suốt, bóng nhiều lớp. Khi mở, menu và hộp thoại nảy nhẹ. Nền trong suốt chỉ dùng cho phần nằm trên nội dung khác: thanh bên, thanh trên, menu, hộp thoại và thông báo. Người dùng tắt được cả nền trong suốt (`glass`) lẫn chuyển động (`motion`).
