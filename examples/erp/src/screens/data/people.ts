// Every person and company in these files is made up.
export const ROLES = ["admin", "manager", "editor", "viewer"] as const
export const USER_STATUSES = ["active", "invited", "locked"] as const

export interface User {
  id: string
  name: string
  email: string
  role: (typeof ROLES)[number]
  status: (typeof USER_STATUSES)[number]
  branch: string
  lastSeen: string | null
}

const NAMES =
  "Lê Quang Huy,Trần Mai Anh,Đỗ Hải Nam,Phạm Thu Hà,Nguyễn Bảo Châu,Vũ Minh Khôi,Hoàng Yến Nhi,Bùi Gia Huy,Đặng Thùy Linh,Ngô Đức Anh,Trịnh Khánh Vy,Phan Hoài Nam,Lý Thanh Tâm,Đinh Công Sơn,Mai Phương Thảo,Tạ Quốc Bảo,Cao Diệu Linh,Hồ Trọng Nghĩa,Dương Ngọc Ánh,Lưu Tuấn Kiệt,Võ Hồng Nhung,Tô Việt Dũng,Châu Mỹ Duyên,Kiều Anh Tú".split(
    ","
  )

export const emailOf = (name: string) =>
  `${name
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .split(" ")
    .reverse()
    .slice(0, 2)
    .join(".")}@congty.example`

const BRANCH = ["hn", "hcm", "hn", "dn", "hcm"]

export const USERS: User[] = NAMES.map((name, index) => ({
  id: `U-${101 + index}`,
  name,
  email: emailOf(name),
  role: index === 0 ? "admin" : ROLES[1 + ((index * 7) % 3)],
  status: index % 9 === 5 ? "locked" : index % 7 === 6 ? "invited" : "active",
  branch: BRANCH[index % BRANCH.length],
  lastSeen:
    index % 7 === 6
      ? null
      : `2026-12-${String(23 - ((index * 3) % 16)).padStart(2, "0")}`,
}))

export const PEOPLE = NAMES.slice(0, 6)
