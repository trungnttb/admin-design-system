import type { CalendarEvent } from "@/lib/calendar-model"

import { PEOPLE } from "./people"

export const TASK_STATES = ["backlog", "todo", "doing", "done"] as const
export const PRIORITIES = ["high", "medium", "low"] as const
export const TASK_KINDS = ["feature", "bug", "docs"] as const

export interface Task {
  id: string
  title: string
  kind: (typeof TASK_KINDS)[number]
  state: (typeof TASK_STATES)[number]
  priority: (typeof PRIORITIES)[number]
  owner: string
  due: string
}

const TITLES =
  "Đăng nhập bằng tài khoản công ty,Sửa lỗi tràn chữ trên điện thoại,Bộ lọc nhiều giá trị cho bảng,Xuất báo cáo tháng ra Excel,Viết hướng dẫn phân quyền,Gửi email nhắc hạn thanh toán,Tìm khách hàng không cần gõ dấu,Lỗi sai tổng tiền khi đổi loại tiền,Trang tổng quan theo chi nhánh,Hướng dẫn nhập dữ liệu từ file,Duyệt nhiều đơn cùng lúc,Lưu bộ lọc hay dùng,Thông báo khi đơn quá hạn,Lỗi mất dữ liệu khi tải lại form,In phiếu giao hàng,Nhật ký thay đổi của đơn hàng,Tối ưu tốc độ mở danh sách đơn,Đổi mật khẩu trong trang cài đặt".split(
    ","
  )

export const TASKS: Task[] = TITLES.map((title, index) => ({
  id: `CV-${301 + index}`,
  title,
  kind:
    title.startsWith("Lỗi") || title.startsWith("Sửa")
      ? "bug"
      : title.includes("ướng dẫn")
        ? "docs"
        : "feature",
  state: TASK_STATES[(index * 3 + 3) % 4],
  priority: PRIORITIES[(index * 2) % 3],
  owner: PEOPLE[index % PEOPLE.length],
  due: `2026-12-${String(18 + ((index * 5) % 13)).padStart(2, "0")}`,
}))

export const CALENDARS = [
  "meeting",
  "deadline",
  "delivery",
  "personal",
] as const
export type CalendarKind = (typeof CALENDARS)[number]
export interface SampleEvent extends CalendarEvent {
  kind: CalendarKind
}
export const colorOfKind = (kind: CalendarKind) =>
  (CALENDARS.indexOf(kind) + 1) as CalendarEvent["color"]

const EVENTS: [string, string | undefined, string, CalendarKind][] = [
  ["2026-12-01", "09:00", "Họp đầu tháng", "meeting"],
  ["2026-12-03", "14:00", "Xem bản thiết kế mới", "meeting"],
  ["2026-12-07", undefined, "Chốt công tháng 11", "deadline"],
  ["2026-12-10", "10:30", "Nhận hàng Thép Minh Khoa", "delivery"],
  ["2026-12-15", undefined, "Nộp báo cáo thuế", "deadline"],
  ["2026-12-16", "15:00", "Phỏng vấn kế toán", "meeting"],
  ["2026-12-18", "08:30", "Giao hàng Đà Nẵng", "delivery"],
  ["2026-12-22", "09:30", "Họp giao ban", "meeting"],
  ["2026-12-22", "11:00", "Nhận bao bì Lộc Thịnh", "delivery"],
  ["2026-12-22", "14:00", "Duyệt ngân sách quý 1", "meeting"],
  ["2026-12-22", "17:30", "Đón con", "personal"],
  ["2026-12-25", undefined, "Hạn gửi kế hoạch 2027", "deadline"],
  ["2026-12-28", "13:30", "Kiểm kho cuối năm", "delivery"],
  ["2026-12-31", "16:00", "Tổng kết năm", "meeting"],
  ["2027-01-04", "09:00", "Họp đầu năm", "meeting"],
]
export const SAMPLE_EVENTS: SampleEvent[] = EVENTS.map(
  ([date, time, title, kind], index) => ({
    id: `E${index + 1}`,
    date,
    time,
    title,
    kind,
    color: colorOfKind(kind),
  })
)

export const SECTION_KINDS = ["cover", "content", "appendix"] as const
export interface Section {
  id: string
  name: string
  kind: (typeof SECTION_KINDS)[number]
  done: boolean
  pages: number
  limit: number
  reviewer: string
}
const SECTIONS: [string, Section["kind"], number, number][] = [
  ["Trang bìa", "cover", 1, 1],
  ["Mục lục", "cover", 2, 2],
  ["Tóm tắt đề xuất", "content", 4, 3],
  ["Giải pháp kỹ thuật", "content", 27, 30],
  ["Thiết kế hệ thống", "content", 18, 16],
  ["Năng lực công ty", "content", 12, 15],
  ["Kết nối với hệ thống hiện có", "content", 9, 12],
  ["Kế hoạch triển khai", "content", 14, 15],
  ["Đội ngũ tham gia", "content", 7, 10],
  ["Bảng giá", "content", 5, 6],
  ["Cam kết bảo hành", "content", 3, 4],
  ["Hồ sơ pháp lý", "appendix", 22, 25],
  ["Hợp đồng tương tự", "appendix", 31, 30],
]
export const SAMPLE_SECTIONS: Section[] = SECTIONS.map(
  ([name, kind, pages, limit], index) => ({
    id: `M${index + 1}`,
    name,
    kind,
    pages,
    limit,
    done: index % 3 !== 2 && index < 9,
    reviewer: index % 4 === 3 ? "" : PEOPLE[index % PEOPLE.length],
  })
)
