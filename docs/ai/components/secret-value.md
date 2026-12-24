# Secret value

An amount or a private detail that starts hidden and shows on request.

Item: `secret-value`

## Imports

- `@/components/secret-value`: `SecretValueProps`, `SecretValue`

## Rules

- For pay and account numbers, so that someone nearby cannot read them.
- Hiding it on screen is not access control: the server does not send the value to whoever may not see it.
- It is hidden again each time the page opens.

## Example: Basic

```tsx
import { SecretValue } from "@/components/secret-value"
import { uiLabels } from "@/lib/labels"

export default function Example() {
  return <SecretValue className="text-lg font-semibold" label="Lương thực nhận tháng 12" value="18.450.000 VND" labels={uiLabels.vi.secretValue} />
}
```

## Props and functions

`?` marks an optional one.

```ts
/** An amount that people nearby should not read from the screen. It starts hidden each time. The browser already has the value: whoever may not see it must not get it from the server. */
<SecretValue> {
  /** What is hidden: "Lương thực nhận". It names the button. */
  label: string
  value: string
  labels: { show: string; hide: string; hidden: string }
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}
```
