import { createContext, useContext, useState, type ReactNode } from "react"

import { CONVERSATIONS, MAILS } from "./data/messages"
import { PAYMENTS } from "./data/payments"
import { USERS } from "./data/people"
import { PRODUCTS } from "./data/products"
import type { Presence } from "./data/shifts"
import { SAMPLE_EVENTS, SAMPLE_SECTIONS, TASKS } from "./data/work"

const DataContext = createContext<ReturnType<typeof useSampleData> | null>(null)

/** Stands in for a server: what changes here is gone after a reload. */
function useSampleData() {
  const [sections, setSections] = useState(SAMPLE_SECTIONS)
  const [payments, setPayments] = useState(PAYMENTS)
  const [tasks, setTasks] = useState(TASKS)
  const [users, setUsers] = useState(USERS)
  const [mails, setMails] = useState(MAILS)
  const [conversations, setConversations] = useState(CONVERSATIONS)
  const [events, setEvents] = useState(SAMPLE_EVENTS)
  const [products, setProducts] = useState(PRODUCTS)
  /** By shift and person. Whoever has not been checked yet is missing. */
  const [attendance, setAttendance] = useState<Record<string, Presence>>({})
  return {
    sections,
    setSections,
    payments,
    setPayments,
    tasks,
    setTasks,
    users,
    setUsers,
    mails,
    setMails,
    conversations,
    setConversations,
    events,
    setEvents,
    products,
    setProducts,
    attendance,
    setAttendance,
  }
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  return <DataContext value={useSampleData()}>{children}</DataContext>
}

export function useAppData() {
  const value = useContext(DataContext)
  if (!value) throw new Error("useAppData must be used within AppStateProvider")
  return value
}
