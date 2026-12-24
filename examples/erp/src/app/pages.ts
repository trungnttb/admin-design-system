import {
  Bot,
  CalendarDays,
  CalendarClock,
  Columns3,
  Hash,
  ListChecks,
  Mail,
  MessageCircle,
  Users,
  type LucideIcon,
} from "lucide-react"

import type { PagePath } from "@/app/shell-text"

export const WORK_PAGES: [PagePath, LucideIcon][] = [
  ["/mail", Mail],
  ["/channels", Hash],
  ["/tasks", ListChecks],
  ["/users", Users],
  ["/chats", MessageCircle],
  ["/calendar", CalendarDays],
  ["/shifts", CalendarClock],
  ["/assistant", Bot],
  ["/board", Columns3],
]
