import { USERS } from "./people"

export const PAYMENT_STATES = ["paid", "pending", "failed", "refunded"] as const
export const METHODS = ["transfer", "card", "wallet", "cash"] as const

export interface Payment {
  id: string
  customer: string
  email: string
  amount: number
  fee: number
  state: (typeof PAYMENT_STATES)[number]
  method: (typeof METHODS)[number]
  branch: string
  date: string
  time: string
}

const RATE = { transfer: 0.003, card: 0.019, wallet: 0.012, cash: 0 }

export const feeOf = (amount: number, method: Payment["method"]) =>
  Math.round(amount * RATE[method])

export const PAYMENTS: Payment[] = Array.from({ length: 48 }, (_, index) => {
  const person = USERS[(index * 5 + 1) % USERS.length]
  const amount = (((index * 37) % 90) + 6) * 145_000
  const method = METHODS[(index * 3) % 4]
  return {
    id: `TT-${20480 - index}`,
    customer: person.name,
    email: person.email,
    amount,
    fee: feeOf(amount, method),
    state:
      index % 11 === 4
        ? "failed"
        : index % 6 === 1
          ? "pending"
          : index % 13 === 7
            ? "refunded"
            : "paid",
    method,
    branch: person.branch,
    date: `2026-12-${String(23 - Math.floor(index / 4)).padStart(2, "0")}`,
    time: `${String(17 - (index % 4) * 3).padStart(2, "0")}:${String((index * 17) % 60).padStart(2, "0")}`,
  }
})

/** What arrives: nothing for a payment that failed or was given back. */
export const netOf = ({ amount, fee, state }: Payment) =>
  state === "paid" || state === "pending" ? amount - fee : 0
