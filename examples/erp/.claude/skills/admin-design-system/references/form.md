# Form

Fields with label, hint and error; numbers, dates and searchable lists; sections and a save bar. Built on react-hook-form and zod.

Item: `form`

## Imports

- `@/lib/form-values`: `isIsoDate`, `gregorian`, `parseNumber`, `formatNumber`, `parseDate`, `typedDate`, `formatDate`, `isoToLocalDate`, `localDateToIso`, `shortWeekday`, `monthCaption`, `foldText`, `withUnknown`, `toggleValue`
- `@/lib/form-schema`: `requiredText`, `positiveNumber`, `requiredDate`
- `@/hooks/use-unload-warning`: `useUnloadWarning`
- `@/components/form-field`: `FieldControlProps`, `FormFieldProps`, `FormField`
- `@/components/number-input`: `NumberInputProps`, `NumberInput`
- `@/components/calendar-day`: `CalendarDayProps`, `CalendarDay`
- `@/components/date-input`: `DateInputProps`, `DateInput`
- `@/components/combobox-input`: `ComboboxOption`, `ComboboxInputProps`, `ComboboxInput`
- `@/components/form-layout`: `FormSection`, `FormGrid`, `FormBar`
- `@/components/multi-combobox-input`: `MultiComboboxInputProps`, `MultiComboboxInput`
- `@/components/select-input`: `SelectInputProps`, `SelectInput`
- `@/components/textarea-input`: `TextareaInputProps`, `TextareaInput`

## Rules

- Check a field when someone leaves it, not while they type for the first time (`mode: "onTouched"`).
- Every field is required unless its `note` says otherwise.
- An error says what to enter: “Enter a number above 0”, not “Invalid”.
- Dates can be typed as 22/12/2026, 22-12-26 or 22122026. “1.5” in a whole-number field is an error, never read as 15.
- With more than about ten choices use the searchable field.
- For a whole number above 0: `NumberInput` with its default `decimals` of 0, and `positiveNumber` in the schema.
- A saved value that is not among the `options`, such as an archived one, is kept and shown. Pass `labelOf` to show its name and not its id.

## Example: Basic

```tsx
import { zodResolver } from "@hookform/resolvers/zod"
import { vi } from "react-day-picker/locale"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { DateInput } from "@/components/date-input"
import { FormField } from "@/components/form-field"
import { FormGrid } from "@/components/form-layout"
import { NumberInput } from "@/components/number-input"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { positiveNumber, requiredDate, requiredText } from "@/lib/form-schema"
import { uiLabels } from "@/lib/labels"
import { notify } from "@/lib/notify"

const schema = z.object({
  item: requiredText("Nhập tên mặt hàng"),
  price: positiveNumber({ required: "Nhập đơn giá", invalid: "Nhập số lớn hơn 0, ví dụ 25.000" }),
  due: requiredDate({ required: "Chọn ngày cần hàng", invalid: "Nhập ngày như 28/12/2026" }),
  note: z.string(),
})

export default function Example() {
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: { item: "", price: null, due: "", note: "" },
  })
  return (
    <form noValidate className="grid w-full gap-4" onSubmit={(event) => void handleSubmit(({ item }) => notify.success(`Đã lưu ${item}`))(event)}>
      <FormGrid>
        <FormField control={control} name="item" label="Mặt hàng">
          {(props) => <Input {...props} />}
        </FormField>
        <FormField control={control} name="price" label="Đơn giá">
          {(props) => <NumberInput {...props} locale="vi-VN" unit="VND" />}
        </FormField>
        <FormField control={control} name="due" label="Ngày cần hàng">
          {(props) => <DateInput {...props} locale="vi-VN" calendarLocale={vi} labels={uiLabels.vi.dateInput} />}
        </FormField>
        <FormField control={control} name="note" label="Ghi chú" note={uiLabels.vi.optional}>
          {(props) => <Input {...props} />}
        </FormField>
      </FormGrid>
      <div>
        <Button data-testid="item-save" type="submit">Lưu mặt hàng</Button>
      </div>
    </form>
  )
}
```

## Example: Choosing from a list

```tsx
import { useForm } from "react-hook-form"

import { ComboboxInput } from "@/components/combobox-input"
import { FormField } from "@/components/form-field"
import { FormGrid } from "@/components/form-layout"
import { MultiComboboxInput } from "@/components/multi-combobox-input"
import { SelectInput } from "@/components/select-input"
import { uiLabels } from "@/lib/labels"

const options = (...names: string[]) => names.map((name) => ({ value: name, label: name }))

export default function Example() {
  const { control } = useForm({ defaultValues: { unit: "Kg", vendor: "", groups: ["Thép"] as string[] } })
  return (
    <form className="w-full" onSubmit={(event) => event.preventDefault()}>
      <FormGrid>
        <FormField control={control} name="unit" label="Đơn vị tính">
          {(props) => <SelectInput {...props} options={options("Kg", "Cuộn", "Thùng")} />}
        </FormField>
        <FormField control={control} name="vendor" label="Nhà cung cấp" hint="Gõ không dấu cũng tìm được">
          {(props) => <ComboboxInput {...props} options={options("Thép Minh Khoa", "Bao bì Lộc Thịnh", "Hóa chất Đông Lâm")} labels={uiLabels.vi.combobox} />}
        </FormField>
        <FormField control={control} name="groups" label="Nhóm hàng">
          {(props) => <MultiComboboxInput {...props} options={options("Thép", "Bao bì", "Hóa chất")} labels={uiLabels.vi.combobox} />}
        </FormField>
      </FormGrid>
    </form>
  )
}
```

## Example: Several lines, with a character count

```tsx
import { useForm } from "react-hook-form"

import { FormField } from "@/components/form-field"
import { TextareaInput } from "@/components/textarea-input"
import { uiLabels } from "@/lib/labels"

export default function Example() {
  const { control } = useForm({ defaultValues: { reason: "Máy cắt 2 hỏng lưỡi, cần thay trước ca chiều." } })
  return (
    <form className="w-full max-w-lg">
      <FormField control={control} name="reason" label="Lý do mua gấp">
        {(props) => <TextareaInput {...props} limit={200} labels={uiLabels.vi.textarea} />}
      </FormField>
    </form>
  )
}
```

## Props and functions

`?` marks an optional one.

```ts
/** Ties a label, hint and error to one control. Spread the props it passes on that control. */
<FormField> {
  control: Control<Values, unknown, Output>
  name: Name
  label: string
  /** Beside the label: "optional". A field without a note is required. */
  note?: string
  hint?: string
  className?: string
  labelClassName?: string
  children: (props: FieldControlProps<FieldPathValue<Values, Name>>) => ReactElement
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** Groups thousands when the user leaves the field, and never changes the text while they type. */
<NumberInput> {
  /** Null, or undefined in a form without a default, is empty. NaN is text that is not a number: it stays visible so the user can correct it. */
  value: number | null | undefined
  onChange: (value: number | null) => void
  locale: string
  decimals?: number // default 0
  /** A unit or currency shown after the number. */
  unit?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
  // and every prop of input
}

/** A day that takes the focus when an arrow key reaches it. shadcn's own day on Base UI does not, so give this one to `Calendar` as `components={{ DayButton: CalendarDay }}`. */
<CalendarDay> {
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
  // and every prop of CalendarDayButton
}

/** Type the date or pick it. Typing 22122026 or 22-12-26 works too. */
<DateInput> {
  /** YYYY-MM-DD, "" when empty, or the text as typed while it is not a date. */
  value: string
  onChange: (value: string) => void
  locale: string
  /** The calendar's language, from react-day-picker/locale. */
  calendarLocale?: ComponentProps<typeof Calendar>["locale"]
  /** First and last day offered in the calendar. Typed dates are checked by the form's schema. */
  min?: string
  max?: string
  labels: { openCalendar: string }
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
  // and every prop of input
}

/** For lists too long for a Select. Search ignores case and Vietnamese tone marks. */
<ComboboxInput> {
  name?: string
  value: string
  onChange: (value: string) => void
  /** The focus has left the field and its list. */
  onBlur?: () => void
  options: readonly ComboboxOption[]
  /** Names a chosen value that is not among the options: an archived one, or one not loaded yet. It is shown as it is without this. */
  labelOf?: (value: string) => string
  labels: { placeholder: string; search: string; empty: string }
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
  // and every prop of Button
}

/** One topic of a form: what it is on the left, its fields on the right. Stacks on narrow screens. */
<FormSection> {
  title: string
  description?: string
  children: ReactNode
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** Two columns where there is room. Give a wide field className="sm:col-span-2". */
<FormGrid> {
  children: ReactNode
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** Stays at the bottom of the window, so saving never needs scrolling. Goes last inside the form. */
<FormBar> {
  status?: ReactNode
  invalid?: boolean // default false
  children: ReactNode
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** Several values from one list, which stays open while picking. Search ignores case and Vietnamese tone marks. */
<MultiComboboxInput> {
  name?: string
  value: readonly string[]
  /** The values in the order of the options, whatever order they were picked in. One that is not among the options comes last. */
  onChange: (value: string[]) => void
  /** The focus has left the field and its list. */
  onBlur?: () => void
  options: readonly ComboboxOption[]
  /** Names a chosen value that is not among the options: an archived one, or one not loaded yet. Such a value is kept, and shown as it is without this. */
  labelOf?: (value: string) => string
  labels: { placeholder: string; search: string; empty: string }
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
  // and every prop of Button
}

/** A Select that takes the props of a FormField. For up to about ten options; more need a ComboboxInput. */
<SelectInput> {
  ref?: Ref<never>
  name?: string
  value: string
  onChange: (value: string) => void
  options: readonly { value: string; label: string }[]
  /** Names a chosen value that is not among the options: an archived one, or one not loaded yet. It is shown as it is without this. */
  labelOf?: (value: string) => string
  placeholder?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
  // and every prop of SelectTrigger
}

/** Text of several lines. It grows with what is typed. */
<TextareaInput> {
  value: string
  onChange: (value: string) => void
  /** Shows how many characters are used. Longer text is not cut off: the form's schema refuses it. */
  limit?: number
  /** "120 / 500". Needed with limit. */
  labels?: { count: (used: number, limit: number) => string }
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
  // and every prop of textarea
}

isIsoDate(value: string): boolean

/** The same language and region, always with the Gregorian calendar and the digits 0 to 9. Thai and Persian would otherwise count the years differently and Arabic write other digits, which nobody could type back. */
gregorian(locale: string): string

/** Number text as people type it. NaN means "not a number", null means "empty". */
parseNumber(text: string, locale: string, decimals: number = 0): number | null

formatNumber(value: number, locale: string, decimals: number = 0): string

/** Reads 22/12/2026, 22-12-26, 22.12.2026 or 22122026 in the locale's own order. Null when it is not a real date from 1900 on. A year of two digits is at most 20 years ahead: 26 is 2026, 85 is 1985. In Thai a year needs four digits. */
parseDate(text: string, locale: string, thisYear: number = new Date().getFullYear()): string | null

/** What a date field hands on: the ISO date, or the text as typed for the schema to refuse. A year that was refused may still look like an ISO date, such as 2569-12-22 in Thai: a space at the end keeps it from passing for one. */
typedDate(text: string, locale: string): string

formatDate(iso: string, locale: string): string

/** For the calendar, which works in the browser's own time zone. */
isoToLocalDate(iso: string): Date

localDateToIso(day: Date): string

/** T2 or M: the calendar's columns are too narrow for more. */
shortWeekday(day: Date, locale: string): string

/** "Tháng 12 năm 2026". */
monthCaption(day: Date, locale: string): string

/** Lower case without tone marks and accents, for searching. Japanese keeps its marks, because ガス and カス are different words. */
foldText(text: string): string

/** The options, then each chosen value that is not among them. */
withUnknown(options: readonly Option[], chosen: readonly string[], labelOf: (value: string) => string = (value) => value): (Option | (Choice & Partial<Option>))[]

/** Ticks or unticks one value. The values come in the order of the options, those that are not among them last. */
toggleValue(chosen: readonly string[], value: string, options: readonly Choice[]): string[]

requiredText(message: string)

/** For NumberInput: empty is null, unreadable text is NaN. */
positiveNumber(messages: { required: string; invalid: string })

/** For DateInput: empty is "", unreadable text is passed on as typed. */
requiredDate(messages: { required: string; invalid: string })

/** The browser's own warning on reload or close. Moving inside the app is the router's job, for example useBlocker. */
useUnloadWarning(active: boolean): void

interface FieldControlProps<Value> {
  id: string
  name: string
  ref: Ref<never>
  value: Value
  /** Takes the new value, or the change event of a native control. */
  onChange: (value: unknown) => void
  onBlur: () => void
  disabled?: boolean
  aria-invalid: boolean
  aria-required: boolean
  aria-describedby: string | undefined
  data-testid: string
}

interface ComboboxOption {
  value: string
  label: string
}

interface Choice {
  value: string
  label: string
}
```
