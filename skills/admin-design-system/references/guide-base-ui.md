# Base UI, not Radix: links, triggers, menus, selects, focus. Read before using components/ui directly

The parts in `components/ui` are shadcn/ui on [Base UI](https://base-ui.com). Up to 0.1 they were on Radix, and so are most examples on the web and what an AI remembers. The components of this system already take care of everything below. It matters when you use `components/ui` directly.

## A link that looks like a button

Give the link the classes of a button. Do not put it inside `Button`: a screen reader would then announce a button, although it opens a page.

```tsx
<Link to="/orders/new" data-testid="order-add" className={cn(buttonVariants({ variant: "outline" }))}>
  {t.newOrder}
</Link>
```

`cn()` is needed: it drops the classes that the variant replaces.

## A button that sends a form

Write `type="submit"`. A `Button` without `type` is a plain button now: it compiles, and pressing it does not send the form.

## A trigger that is another component

There is no `asChild`. Pass the element in `render` and leave the content as children.

```tsx
<DropdownMenuTrigger render={<Button data-testid="order-actions" variant="ghost" size="icon" aria-label={t.actions} />}>
  <MoreHorizontal aria-hidden />
</DropdownMenuTrigger>
```

## Menus

```tsx
<DropdownMenuContent>
  <DropdownMenuGroup>
    <DropdownMenuLabel>{t.order}</DropdownMenuLabel>
    <DropdownMenuItem data-testid="order-delete" onClick={remove}>{t.delete}</DropdownMenuItem>
  </DropdownMenuGroup>
</DropdownMenuContent>
```

- An item runs `onClick`. An `onSelect` compiles and never runs.
- `DropdownMenuLabel` has to be in a `DropdownMenuGroup`. Outside of one, React throws an error when the menu opens and the page goes blank.
- Checkbox and radio items leave the menu open. Add `closeOnClick` to close it.

## Select and toggle group

```tsx
<Select items={options} value={value || null} onValueChange={(next) => setValue(next ?? "")}>
```

- Without `items` (`{ value, label }[]`) the closed select shows the value, not its label. `SelectInput` does this for you.
- `ToggleGroup` takes and gives an array, also for a single choice. For one of a few, use `SegmentedControl`.

## Focus and closing

- `initialFocus` and `finalFocus` on the content say where the focus goes.
- `onOpenChange` gets the reason as well, and can refuse:

```tsx
<Dialog
  open={open}
  onOpenChange={(next, details) => {
    if (details.reason === "escape-key" && dirty) return details.cancel()
    setOpen(next)
  }}
>
```

## Calendar

In shadcn's `Calendar` on Base UI the arrow keys do not move from day to day. `DateInput` and `DateRangePicker` take care of it. For a `Calendar` of your own, pass `CalendarDay`, which is installed with them:

```tsx
<Calendar mode="single" components={{ DayButton: CalendarDay }} … />
```

## Styling a state

A state is an attribute that is there or not: `data-open:`, `data-checked:`, `data-pressed:`, `data-active:`, `data-disabled:`. `data-[state=open]:` matches nothing. The width of the trigger is `var(--anchor-width)`.
