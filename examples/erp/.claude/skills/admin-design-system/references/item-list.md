# Item list

A short list inside a card, such as the five latest orders.

Item: `item-list`

## Imports

- `@/components/item-list`: `ItemList`, `ItemProps`, `Item`

## Rules

- For up to about eight items. With more, or when sorting is needed, use Data table.

## Example: Basic

```tsx
import { Item, ItemList } from "@/components/item-list"
import { PersonAvatar } from "@/components/person"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const ORDERS = [
  { code: "PO-1042", person: "Lê Quang Huy", amount: "186.400.000 VND" },
  { code: "PO-1043", person: "Nguyễn Thu Hà", amount: "24.900.000 VND" },
  { code: "PO-1044", person: "Trần Đức Anh", amount: "8.150.000 VND" },
]

export default function Example() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Đơn mới nhất</CardTitle>
      </CardHeader>
      <CardContent>
        <ItemList label="Đơn mới nhất">
          {ORDERS.map(({ code, person, amount }) => (
            <Item key={code} leading={<PersonAvatar name={person} />} title={person} description={code} trailing={amount} />
          ))}
        </ItemList>
      </CardContent>
    </Card>
  )
}
```

## Props and functions

`?` marks an optional one.

```ts
/** A short list inside a card: the last few payments, the best products. For more than about eight, use a DataTable. */
<ItemList> {
  label: string
  children: ReactNode
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

<Item> {
  /** An avatar, a rank or an icon. */
  leading?: ReactNode
  title: ReactNode
  description?: ReactNode
  /** At the right: an amount, a status, a menu. */
  trailing?: ReactNode
  /** Under both, over the full width: a bar or a row of figures. */
  children?: ReactNode
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}
```
