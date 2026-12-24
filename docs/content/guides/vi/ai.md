AI viết giao diện hay sai vì phải đoán: tự làm lại một bảng đã có sẵn, nghĩ ra prop không tồn tại, hoặc viết thẳng mã màu. Để tránh việc đó, mỗi component ở đây có thêm một bản tài liệu viết cho AI, gồm cách import, quy tắc, ví dụ chạy được và toàn bộ props.

## Claude Code: cài skill vào dự án

Chạy trong thư mục dự án:

```bash
npx shadcn@latest add https://trungnttb.github.io/admin-design-system/r/ai.json --overwrite
```

Lệnh này tạo ra thư mục `.claude/skills/admin-design-system`. Claude Code tự đọc khi bạn nhờ làm giao diện. Lúc đầu nó chỉ đọc quy tắc chung và danh sách component, sau đó mới mở tài liệu của những component cần dùng, nên không tốn nhiều token.

Cập nhật design system thì chạy lại lệnh này, để tài liệu khớp với phiên bản đang cài.

## Công cụ AI khác

Bảo công cụ đó đọc một trong các địa chỉ sau:

| Địa chỉ | Nội dung |
| --- | --- |
| [`llms.txt`](/llms.txt) | Mục lục các trang, theo chuẩn [llmstxt.org](https://llmstxt.org) |
| [`llms-full.txt`](/llms-full.txt) | Toàn bộ tài liệu trong một file |
| [`components/data-table.md`](/components/data-table.md) | Bản markdown của một component. Component nào cũng có, chỉ cần thêm `.md` vào địa chỉ trang |

Mỗi trang component có nút “Sao chép cho AI” để dán vào khung chat.

## Tài liệu lấy từ đâu

Props lấy từ TypeScript của component, còn ví dụ là chính file đang chạy trên trang này. `npm run build` tạo lại tất cả, và test báo lỗi nếu mã nguồn đã đổi mà tài liệu cho AI chưa được tạo lại.
