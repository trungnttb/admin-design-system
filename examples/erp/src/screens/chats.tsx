import { CircleCheck, CircleX, Hash, TriangleAlert } from "lucide-react"
import { useState } from "react"

import {
  ChatComposer,
  ChatDay,
  ChatMessage,
  ChatThread,
} from "@/components/chat"
import { DetailList } from "@/components/detail-panel"
import { PageHeader } from "@/components/page-header"
import { EmptyState } from "@/components/page-states"
import { PersonAvatar } from "@/components/person"
import { SplitItem, SplitView } from "@/components/split-view"
import { StatusBadge } from "@/components/status-badge"
import { foldText } from "@/lib/form-values"

import { useApp, useText } from "@/app/context"
import { CHANNELS, ME, type Conversation, type Message } from "./data/messages"
import { SearchBox } from "./parts"
import { useAppData } from "./state"
import { shellText } from "@/app/shell-text"
import { workText } from "./text/work"

const NOTICE_ICON = {
  success: CircleCheck,
  warning: TriangleAlert,
  danger: CircleX,
}

const withMessage = (
  all: Conversation[],
  id: string,
  text: string,
  time: string
) =>
  all.map((item) =>
    item.id === id
      ? {
          ...item,
          messages: [
            ...item.messages,
            {
              id: String(item.messages.length + 1),
              author: ME,
              own: true,
              time,
              text,
            },
          ],
        }
      : item
  )
const withRead = (all: Conversation[], id: string) =>
  all.map((item) => (item.id === id ? { ...item, unread: 0 } : item))

function Notice({
  id,
  notice,
}: {
  id: string
  notice: NonNullable<Message["notice"]>
}) {
  return (
    <div className="grid max-w-md gap-3 rounded-xl border p-3">
      <StatusBadge
        tone={notice.tone}
        icon={NOTICE_ICON[notice.tone]}
        className="justify-self-start whitespace-normal"
      >
        {notice.title}
      </StatusBadge>
      <DetailList
        data-testid={`notice-${id}`}
        items={notice.facts.map(([label, value]) => ({ label, value }))}
      />
    </div>
  )
}

function Thread({
  conversation,
  onSend,
  channel = false,
}: {
  conversation: Conversation
  onSend: (text: string) => void
  channel?: boolean
}) {
  const t = useText(workText)
  const { ui } = useApp()
  const name = channel ? `#${conversation.name}` : conversation.name
  return (
    <>
      <header className="flex items-center gap-3 border-b p-3">
        {channel ? (
          <Hash aria-hidden className="size-5 text-muted-foreground" />
        ) : (
          <PersonAvatar name={conversation.name} />
        )}
        <div className="grid text-sm leading-tight">
          <h2 className="font-medium">{conversation.name}</h2>
          {!channel && (
            <span className="text-muted-foreground">
              {conversation.online ? t.isOnline : t.offline}
            </span>
          )}
        </div>
      </header>
      <ChatThread
        key={conversation.id}
        label={name}
        latest={conversation.messages.length}
      >
        <ChatDay>{t.today}</ChatDay>
        {conversation.messages.map((message) => (
          <ChatMessage
            data-testid={`message-${message.id}`}
            key={message.id}
            author={message.own ? t.me : message.author}
            own={message.own && !channel}
            time={message.time}
            plain={channel}
          >
            {message.notice ? (
              <Notice id={message.id} notice={message.notice} />
            ) : (
              message.text
            )}
          </ChatMessage>
        ))}
      </ChatThread>
      <div className="border-t p-3">
        <ChatComposer
          key={conversation.id}
          placeholder={t.messageTo(name)}
          labels={ui.chat}
          onSend={onSend}
        />
      </div>
    </>
  )
}

export function ChatsPage() {
  const t = useText(workText)
  const { pages } = useText(shellText)
  const { ui } = useApp()
  const { conversations, setConversations } = useAppData()
  const [openId, setOpenId] = useState<string | null>(null)
  const [query, setQuery] = useState("")
  const current = conversations.find((item) => item.id === openId)
  const found = conversations.filter((item) =>
    foldText(
      [item.name, ...item.messages.map((message) => message.text)].join(" ")
    ).includes(foldText(query.trim()))
  )
  return (
    <div className="grid gap-5 [&>*]:min-w-0">
      <PageHeader title={pages["/chats"]} />
      <SplitView
        open={current !== undefined}
        onBack={() => setOpenId(null)}
        labels={ui.splitView}
        list={
          <>
            <div className="border-b p-2">
              <SearchBox
                data-testid="chats-search"
                className="w-full"
                label={t.searchChats}
                value={query}
                onChange={setQuery}
              />
            </div>
            {found.length === 0 ? (
              <EmptyState title={t.noChats} />
            ) : (
              <ul
                aria-label={t.conversations}
                className="grid min-h-0 flex-1 content-start gap-0.5 overflow-y-auto p-2"
              >
                {found.map((item) => {
                  const last = item.messages[item.messages.length - 1]
                  return (
                    <SplitItem
                      data-testid={`open-${item.id}`}
                      key={item.id}
                      active={item.id === openId}
                      leading={
                        <PersonAvatar
                          name={item.name}
                          online={item.online ? t.online : undefined}
                        />
                      }
                      title={item.name}
                      time={last.time}
                      unread={
                        item.unread > 0 ? t.unreadCount(item.unread) : undefined
                      }
                      onSelect={() => {
                        setOpenId(item.id)
                        setConversations((all) => withRead(all, item.id))
                      }}
                    >
                      <span className="truncate text-muted-foreground">
                        {last.own && `${t.me}: `}
                        {last.text}
                      </span>
                    </SplitItem>
                  )
                })}
              </ul>
            )}
          </>
        }
      >
        {current ? (
          <Thread
            conversation={current}
            onSend={(text) =>
              setConversations((all) =>
                withMessage(all, current.id, text, t.now)
              )
            }
          />
        ) : (
          <div className="grid flex-1 place-items-center">
            <EmptyState title={t.conversations} description={t.searchChats} />
          </div>
        )}
      </SplitView>
    </div>
  )
}

export function ChannelsPage() {
  const t = useText(workText)
  const { pages } = useText(shellText)
  const { ui } = useApp()
  const [channels, setChannels] = useState(CHANNELS)
  const [openId, setOpenId] = useState<string | null>(null)
  const current = channels.find((item) => item.id === openId) ?? channels[0]
  return (
    <div className="grid gap-5 [&>*]:min-w-0">
      <PageHeader title={pages["/channels"]} description={t.channelHint} />
      <SplitView
        open={openId !== null}
        onBack={() => setOpenId(null)}
        labels={ui.splitView}
        list={
          <ul
            aria-label={t.channels}
            className="grid min-h-0 flex-1 content-start gap-0.5 overflow-y-auto p-2"
          >
            {channels.map((item) => (
              <SplitItem
                data-testid={`open-${item.id}`}
                key={item.id}
                active={item.id === current.id}
                leading={
                  <Hash
                    aria-hidden
                    className="mt-0.5 size-4 text-muted-foreground"
                  />
                }
                title={item.name}
                unread={
                  item.unread > 0 && item.id !== current.id
                    ? t.unreadCount(item.unread)
                    : undefined
                }
                onSelect={() => {
                  setOpenId(item.id)
                  setChannels((all) => withRead(all, item.id))
                }}
              />
            ))}
          </ul>
        }
      >
        <Thread
          channel
          conversation={current}
          onSend={(text) =>
            setChannels((all) => withMessage(all, current.id, text, t.now))
          }
        />
      </SplitView>
    </div>
  )
}
