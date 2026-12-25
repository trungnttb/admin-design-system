Các file trong `components/ui` là shadcn/ui bản dùng [Base UI](https://base-ui.com) (bản 0.1 dùng Radix). Ví dụ trên mạng và code do AI sinh ra phần lớn vẫn viết cho Radix, chép vào sẽ sai ở những chỗ dưới đây. Component của bộ này đã xử lý sẵn, bạn chỉ cần để ý khi dùng thẳng `components/ui`.

## Link trông như nút

Lấy class của nút bằng `buttonVariants()` rồi gắn vào link. Đừng đặt link trong `Button`, vì trình đọc màn hình sẽ đọc là nút trong khi bấm vào lại mở trang khác.

```tsx
<Link to="/orders/new" data-testid="order-add" className={cn(buttonVariants({ variant: "outline" }))}>
  {t.newOrder}
</Link>
```

Luôn bọc trong `cn()`. Thiếu nó thì class chung của nút và class của variant cùng nằm trên link, và có thể ra sai màu viền.

## Nút gửi form

Phải ghi rõ `type="submit"`. Trước đây `Button` không có `type` vẫn gửi form, còn giờ nó mặc định là `type="button"`: build không báo lỗi nhưng bấm vào thì form không được gửi.

## Trigger: dùng `render` thay cho `asChild`

Không còn `asChild`. Truyền element vào `render`, còn nội dung để ở children.

```tsx
<DropdownMenuTrigger render={<Button data-testid="order-actions" variant="ghost" size="icon" aria-label={t.actions} />}>
  <MoreHorizontal aria-hidden />
</DropdownMenuTrigger>
```

## Menu

```tsx
<DropdownMenuContent>
  <DropdownMenuGroup>
    <DropdownMenuLabel>{t.order}</DropdownMenuLabel>
    <DropdownMenuItem data-testid="order-delete" onClick={remove}>{t.delete}</DropdownMenuItem>
  </DropdownMenuGroup>
</DropdownMenuContent>
```

- Mục trong menu dùng `onClick`. Viết `onSelect` thì vẫn compile được nhưng bấm vào không có gì xảy ra.
- `DropdownMenuLabel` phải nằm trong `DropdownMenuGroup`. Nếu không, React báo lỗi lúc mở menu và cả trang thành trắng.
- Chọn một mục checkbox hoặc radio thì menu vẫn mở. Muốn menu đóng lại, thêm `closeOnClick` vào mục đó.

## Select và toggle group

```tsx
<Select items={options} value={value || null} onValueChange={(next) => setValue(next ?? "")}>
```

- Truyền `items` (`{ value, label }[]`) cho `Select`. Thiếu nó thì lúc đóng, select hiện value (`active`) chứ không hiện label (`Đang hoạt động`). `SelectInput` đã tự truyền `items`.
- `ToggleGroup` nhận và trả về mảng, kể cả khi chỉ được chọn một. Cần chọn một trong vài mục thì dùng `SegmentedControl`.

## Focus khi mở, khi đóng, và cách chặn đóng

- Đặt `initialFocus` và `finalFocus` trên `DialogContent`, `SheetContent` hoặc `PopoverContent` để chọn phần tử nhận focus khi mở và sau khi đóng.
- `onOpenChange` có thêm tham số cho biết vì sao đóng: nhấn Escape, bấm ra ngoài. Gọi `details.cancel()` thì không đóng nữa:

```tsx
<Dialog
  open={open}
  onOpenChange={(next, details) => {
    if (details.reason === "escape-key" && dirty) return details.cancel()
    setOpen(next)
  }}
>
```

## Lịch

`Calendar` của shadcn bản Base UI không chuyển focus sang ngày khác khi bấm phím mũi tên. `DateInput` và `DateRangePicker` đã xử lý sẵn. Nếu dùng thẳng `Calendar`, hãy truyền `CalendarDay` vào prop `components` như dưới đây. Cài `form` hoặc `filters` là có sẵn file này, import từ `@/components/calendar-day`:

```tsx
<Calendar mode="single" components={{ DayButton: CalendarDay }} … />
```

## Style theo trạng thái

Khi đang mở, phần tử có thuộc tính `data-open`; khi đóng thì không có. Vì vậy class viết là `data-open:`, `data-checked:`, `data-pressed:`, `data-active:`, `data-disabled:`. Class viết kiểu `data-[state=open]:` không còn tác dụng.

Muốn popup rộng bằng trigger thì dùng `var(--anchor-width)`.
