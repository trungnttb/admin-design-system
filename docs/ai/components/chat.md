# Chat

Messages, a box to write in, and following the newest one.

Item: `chat`

## Imports

- `@/components/chat`: `ChatThreadProps`, `ChatThread`, `ChatDay`, `ChatMessageProps`, `ChatMessage`, `ChatComposerProps`, `ChatComposer`

## Rules

- Enter sends, Shift+Enter starts a new line.
- A new message does not move someone who is reading older ones.
- Give long answers from an assistant `plain`, without a coloured ground.

## Example: Basic

```tsx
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
```

## Props and functions

`?` marks an optional one.

```ts
/** The messages of one conversation, oldest first. Follows new ones, unless the reader has scrolled up. */
<ChatThread> {
  label: string
  children: ReactNode
  /** Changes when a message is added or grows, so the newest one stays in view. */
  latest: string | number
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

<ChatDay> {
  children: ReactNode
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

<ChatMessage> {
  author: string
  time?: string
  /** Written by the person looking at it: at the right, without a name. */
  own?: boolean // default false
  /** Replaces the initials, for an assistant or an app. */
  avatar?: ReactNode
  /** Without a coloured ground, for long answers and cards. */
  plain?: boolean // default false
  children: ReactNode
  /** Under the message: copy, try again. */
  actions?: ReactNode
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** Enter sends, Shift+Enter starts a new line. */
<ChatComposer> {
  /** "Nhắn cho Lê Quang Huy". Also the box's name. */
  placeholder: string
  onSend: (text: string) => void
  /** While an answer is being written: the button stops it. */
  onStop?: () => void
  busy?: boolean // default false
  /** Beside the send button: attach a file, choose a model. */
  tools?: ReactNode
  labels: { send: string; stop?: string }
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}
```
