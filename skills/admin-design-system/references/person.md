# Person

An avatar with initials, a name and one more line.

Item: `person`

## Imports

- `@/components/person`: `PersonAvatarProps`, `PersonAvatar`, `Person`
- `@/lib/person-name`: `initialsOf`

## Rules

- For the picture alone use `PersonAvatar`.
- The green dot needs words (`online`) for people who use a screen reader.
- For a Japanese, Chinese or Korean name the avatar has the first letter of the family name.

## Example: Basic

```tsx
import { Person, PersonAvatar } from "@/components/person"

export default function Example() {
  return (
    <div className="flex flex-wrap items-center gap-8">
      <Person name="Lê Quang Huy" detail="Phòng sản xuất" />
      <Person name="Phạm Gia Linh" detail="Phòng mua hàng" online="đang trực tuyến" />
      <PersonAvatar name="Nguyễn Thu Hà" />
    </div>
  )
}
```

## Props and functions

`?` marks an optional one.

```ts
<PersonAvatar> {
  name: string
  /** Text for the green dot: "đang trực tuyến". */
  online?: string
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** Who someone is, in a table cell or a list. In a table give it className="min-w-max", so the name is never cut off. */
<Person> {
  name: string
  /** Text for the green dot: "đang trực tuyến". */
  online?: string
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
  detail?: ReactNode
}

/** Two letters for an avatar. A Vietnamese name ends with the given name, so it takes the last two words: "Lê Quang Huy" is QH. A Japanese, Chinese or Korean name starts with the family name, and one letter of it is enough: "山田 太郎" is 山. */
initialsOf(name: string): string
```
