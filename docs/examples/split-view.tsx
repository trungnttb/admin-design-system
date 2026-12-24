import { useState } from "react"

import { PersonAvatar } from "@/components/person"
import { SplitItem, SplitView } from "@/components/split-view"
import { uiLabels } from "@/lib/labels"

const TICKETS = [
  { id: "1", person: "Lê Quang Huy", time: "09:42", subject: "Thiếu 2 cuộn thép trong lô hàng", body: "Lô về sáng nay thiếu 2 cuộn so với phiếu giao. Nhờ phòng mua hàng hỏi lại nhà cung cấp." },
  { id: "2", person: "Nguyễn Thu Hà", time: "Hôm qua", subject: "Xin đổi ngày giao bao bì", body: "Kho đang đầy, xin dời ngày giao sang thứ Sáu." },
]

export default function Example() {
  const [current, setCurrent] = useState(TICKETS[0])
  const [open, setOpen] = useState(false)
  return (
    <div className="p-4">
      <SplitView
        className="h-[calc(100svh-2rem)]"
        open={open}
        onBack={() => setOpen(false)}
        labels={uiLabels.vi.splitView}
        list={TICKETS.map((ticket) => (
          <SplitItem
            key={ticket.id}
            active={ticket === current}
            onSelect={() => {
              setCurrent(ticket)
              setOpen(true)
            }}
            leading={<PersonAvatar name={ticket.person} />}
            title={ticket.person}
            time={ticket.time}
          >
            {ticket.subject}
          </SplitItem>
        ))}
      >
        <article className="grid gap-2 p-4 text-sm">
          <h3 className="font-medium">{current.subject}</h3>
          <p>{current.body}</p>
        </article>
      </SplitView>
    </div>
  )
}
