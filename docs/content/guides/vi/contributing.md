## Khi nào nên thêm

Khi có hai dự án cùng cần, hoặc một dự án dùng ở nhiều màn hình. Chưa tới mức đó thì để component trong dự án.

## Các bước

1. **Tìm trong shadcn trước**: `npx shadcn@latest search @shadcn -q <tên>`. Dùng được ngay thì dừng ở đây.
2. **Viết trong `registry/`**. Nhãn truyền qua props, màu lấy từ biến CSS, state do component cha giữ. Component phải nhận `data-testid`, dùng được bằng bàn phím và trình đọc màn hình ([cách làm](/docs/testing)). Không đưa từ ngữ của một nghiệp vụ cụ thể vào component.
3. **Khai báo trong `registry.json`** kèm các package và component mà nó cần. Thiếu cái nào thì test báo lỗi.
4. **Tách phần tính toán ra file `.ts`** và viết test trong `tests/`.
5. **Thêm trang docs**: một file ví dụ trong `docs/examples/` và một mục trong `docs/content/components.ts`, đủ ba ngôn ngữ. Bảng props tự lấy từ mã nguồn. Vẽ thêm một hình xem trước nhỏ (SVG) trong `docs/previews.tsx`, hình này hiện ở trang danh sách component. Thiếu trang docs hoặc thiếu hình thì test báo lỗi.
6. **Thêm vào gallery** (`gallery/app.tsx`), rồi viết thêm bước kiểm tra hành vi của nó trong `scripts/check-gallery.mjs`.
7. **Dùng thử trên một màn hình thật**, chẳng hạn một màn hình của `examples/erp/`. Xem ở giao diện sáng và tối, ở chiều rộng 400px, khi chỉ dùng bàn phím, và lúc màn hình trống, đang tải hoặc bị lỗi.
8. **Cập nhật bản Claude Design** trong `claude-design/`.

## Chạy kiểm tra

```bash
npm run build && npm test && npm run lint && npm run typecheck && npm run check
```

`npm run check` chạy Chrome headless để kiểm tra: độ tương phản ở mọi gam màu; giao diện khi màn hình rộng 400px; thao tác bằng bàn phím; các trang docs; và những lỗi chỉ xảy ra trong tình huống hiếm (`gallery/edge-cases.tsx`). Lệnh này không kiểm tra trên Safari, Firefox và trình đọc màn hình thật. Mặc định chỉ mở 2 trình duyệt cùng lúc.

## Phát hành

Ghi thay đổi vào đầu `CHANGELOG.md`, rồi chạy `npm run set-version 0.2.0` với số phiên bản mới. Lệnh này ghi số phiên bản vào mọi nơi cần có. Sau đó chạy lại `npm run build` và các kiểm tra ở trên. File nào dự án không còn cần thì ghi vào mục “Removed files” của changelog, vì lệnh cập nhật không tự xóa file.

Sau khi gắn tag `v0.2.0`, chạy `npm run set-version 0.3.0-dev` và `npm run build`. Nếu bỏ qua bước này, dự án nào cài từ code đang làm dở cũng mang cùng số với bản đã phát hành, không phân biệt được.

GitHub chỉ deploy trang docs này từ nhánh `main` khi số phiên bản không có đuôi `-dev`. Nhờ vậy, các lệnh cài trên trang luôn lấy về một bản đã phát hành.

## Nhờ Claude Code làm

Mở thư mục `admin-design-system` bằng Claude Code rồi nói việc cần làm, ví dụ “thêm gam màu tím” hoặc “sửa Data table rồi ra bản mới”. Skill `update-design-system` trong repo hướng dẫn nó đi đủ các bước: sửa mã nguồn, cập nhật tài liệu, chạy kiểm tra, ghi changelog và cài sang các dự án.
