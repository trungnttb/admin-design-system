import { useState } from "react"

import { ChatComposer, ChatDay, ChatMessage, ChatThread } from "@/components/chat"
import { uiLabels } from "@/lib/labels"

export default function Example() {
  const [messages, setMessages] = useState([
    { author: "Lê Quang Huy", text: "Lô thép sáng nay thiếu 2 cuộn.", own: false },
    { author: "Phạm Gia Linh", text: "Để mình hỏi lại nhà cung cấp.", own: true },
  ])
  return (
    <div className="flex h-80 w-full flex-col rounded-xl border bg-card">
      <ChatThread label="Tin nhắn với Lê Quang Huy" latest={messages.length} className="min-h-0 flex-1">
        <ChatDay>Hôm nay</ChatDay>
        {messages.map(({ author, text, own }, index) => (
          <ChatMessage key={index} author={author} own={own} time="09:42">
            {text}
          </ChatMessage>
        ))}
      </ChatThread>
      <ChatComposer placeholder="Nhắn cho Lê Quang Huy" labels={uiLabels.vi.chat} onSend={(text) => setMessages([...messages, { author: "Phạm Gia Linh", text, own: true }])} />
    </div>
  )
}
