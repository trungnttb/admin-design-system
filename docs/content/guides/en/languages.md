The components hold no words at all, labels for screen readers included. Everything comes in through `labels` and props such as `title`.

## Ready-made labels

`uiLabels` has the common labels in Vietnamese, English and Japanese. `InlineEdit`, `DateRangePicker`, `PlanTable` and the `hint` of `FileUpload` are not in it: their words depend on your content.

```tsx
import { uiLabels } from "@/lib/labels"

const ui = uiLabels[locale]

<DataTable labels={ui.dataTable} … />
<FilterBar labels={ui.filterBar} … />
```

To change one label, replace that one and keep the rest:

```tsx
<DataTable labels={{ ...ui.dataTable, selectRow: (code) => `Select order ${code}` }} … />
```

## Let people switch

Put the [Language menu](/components/top-bar) in the top bar. When the language changes, also set `document.documentElement.lang`, so that browsers and screen readers read the page correctly.

## Numbers and dates

Components take a `locale` such as `vi-VN`, `en-GB` or `ja-JP` and write numbers and dates to match:

- Vietnamese: 186.400.000 and 22/12/2026.
- Japanese: 186,400,000 and 2026/12/22.
- `DateInput` and `DateRangePicker` also need `calendarLocale` for the calendar they open, from `react-day-picker/locale`.

Dates always use the Gregorian calendar and the digits 0 to 9, in Thai, Persian and Arabic too, so that people can type back what they see. A test reads back dates and numbers in 26 regions. Weeks in `MonthCalendar` start on the day that is usual in the region of `locale`.

## Right-to-left languages

Not supported: the layout, the arrows and the side panels stay as they are for Arabic or Hebrew.

## The font for Japanese

The three fonts on offer have no Japanese letters. When the page's `lang` is `ja`, `design-system.css` shows them in a font of the computer: Hiragino Sans, Yu Gothic or Noto Sans JP.

## Add another language

Write an object of type `UiLabels` in the project's own code. TypeScript reports any label that is missing:

```ts
import type { UiLabels } from "@/lib/labels"

export const ko: UiLabels = { … }
```
