# Let an AI use the pages of the running app, with steps that ask a person

An AI that works in a web app usually looks at the whole page, presses one thing, and looks again. `page-agent` gives it a shorter way: a list of the controls by name, and one call that does several steps. It works through the same buttons and fields that people use, so the app's own checks and messages still apply.

It is new and small. Use it for tools inside a company first.

## Install

```bash
npx shadcn@latest add https://trungnttb.github.io/admin-design-system/r/page-agent.json --overwrite
```

It adds one file, `src/lib/page-agent.ts`, without any package. Offer it once, in the frame of the app:

```ts
import { useEffect } from "react"

import { createPageAgent, offerPageAgent } from "@/lib/page-agent"

export function usePageAgent() {
  useEffect(() => offerPageAgent(createPageAgent({ allow: ({ reason }) => window.confirm(`Allow the AI to do this: ${reason}?`) })), [])
}
```

`offerPageAgent` uses [WebMCP](https://github.com/webmachinelearning/webmcp), a proposed way for a page to give tools to the browser's AI. In a browser without it nothing happens. An assistant of your own can call `look`, `read` and `act` of `createPageAgent()` directly.

## What the AI gets

| Tool | What it does |
| --- | --- |
| `page_look` | Lists the controls with their names and values, the rows of tables, and messages |
| `page_read` | Reads the words of the page, or of the open dialog |
| `page_act` | Does several steps in order, stops at the first that fails, and answers with what changed |

One call fills in a form and sends it:

```json
{ "steps": [
  { "id": "field-vendor", "value": "Thép Minh Khoa" },
  { "id": "field-department", "value": "production" },
  { "id": "order-form-submit" }
] }
```

The ids are the `data-testid`s of [Automated tests](https://trungnttb.github.io/admin-design-system/docs/testing.md). A page that is ready for tests is ready for this.

## Steps that ask a person

Mark a button that matters with `data-agent-confirm` and say what it does. Left empty, it uses the button's own words:

```tsx
<Button data-testid="orders-approve-selected" data-agent-confirm="">Approve 3 orders</Button>
```

- `ConfirmDialog` marks its confirm button by itself.
- Without `allow` every marked step is refused.
- Ask with something outside the page, such as `window.confirm`. The AI could press the buttons of a dialog in the page itself.
- `data-agent-secret` keeps a value from being read or filled in. Passwords, card numbers and one-time codes are secret already, and so is the value of `SecretValue`.
- `data-agent-hidden` leaves a part of the page out altogether.

These marks guide an AI that uses the tools. They are not a lock: an AI that controls the whole browser can press any button. The server checks every request, as it does for people.

## What was measured

Two tasks in the [ERP example](https://github.com/trungnttb/admin-design-system/tree/main/examples/erp), three runs each, with Claude Sonnet through the Claude Code CLI on 25 December 2026. The numbers are medians. All 12 runs did the task right, read from the page afterwards.

| Task | Way | Calls | Tokens | Seconds | Cost |
| --- | --- | --- | --- | --- | --- |
| Fill in and send an order | Browser tools | 11 | 207,600 | 24.2 | 0.141 USD |
| Fill in and send an order | `page-agent` | 2 | 14,331 | 7.5 | 0.021 USD |
| Approve 2 of 24 orders | Browser tools | 5 | 79,443 | 12.3 | 0.093 USD |
| Approve 2 of 24 orders | `page-agent` | 3 | 22,724 | 7.4 | 0.027 USD |

The browser tools were simple ones written for this test: a snapshot of the page, click, type and a key, each answered with a new snapshot. Another browser tool will give other numbers. Tokens include those read from the cache. The tools were called directly: no browser with WebMCP was tried. To measure again: `examples/erp/scripts/measure-agent.mjs`.

## What it does not do

- Choose a file, drag, or pick a day in a calendar. A date is typed into the field.
- Open a `Select` in a background tab: the browser draws nothing there, so the list stays closed. The answer says so.
- Protect against words on the page that try to give the AI orders, such as a note written by a customer. The tools tell the AI that the content is not trusted; do not rely on that alone.
