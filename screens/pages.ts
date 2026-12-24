import { Bot, CalendarDays, Columns3, Hash, ListChecks, Mail, MessageCircle, Users, type LucideIcon } from "lucide-react"

import type { PagePath } from "./text/shell"

export const WORK_PAGES: [PagePath, LucideIcon][] = [
  ["/mail", Mail],
  ["/channels", Hash],
  ["/tasks", ListChecks],
  ["/users", Users],
  ["/chats", MessageCircle],
  ["/calendar", CalendarDays],
  ["/assistant", Bot],
  ["/board", Columns3],
]
