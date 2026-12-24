import { Check, Palette, RotateCcw, X } from "lucide-react"
import { useId, type ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { useAppearance } from "@/hooks/use-appearance"
import { useDocked } from "@/hooks/use-docked"
import { APPEARANCE_OPTIONS, type Appearance } from "@/lib/appearance"
import type { ThemeCustomizerLabels } from "@/lib/theme-customizer-labels"
import { testId, type TestIdProps } from "@/lib/test-id"

const FONT_NAMES: Record<Appearance["font"], string> = {
  inter: "Inter",
  "be-vietnam-pro": "Be Vietnam Pro",
  "ibm-plex-sans": "IBM Plex Sans",
}

type SegmentKey = Exclude<keyof Appearance, "preset" | "font">

export interface ThemeCustomizerProps extends TestIdProps {
  labels: ThemeCustomizerLabels
  /** Groups to leave out, for example the sidebar ones in an app without a sidebar. */
  hide?: readonly (keyof Appearance)[]
}

export function ThemeCustomizer({ labels, hide = [], "data-testid": test = "theme-customizer" }: ThemeCustomizerProps) {
  const { appearance, presets, setOption, reset } = useAppearance()
  const id = useId()
  const docked = useDocked()

  const segment = (name: SegmentKey) =>
    hide.includes(name) ? null : (
      <Field key={name} id={`${id}-${name}`} label={labels.groups[name]}>
        <ToggleGroup
          type="single"
          variant="outline"
          spacing={0}
          className="w-full"
          aria-labelledby={`${id}-${name}`}
          value={appearance[name]}
          onValueChange={(value) => value && setOption(name, value as Appearance[SegmentKey])}
        >
          {APPEARANCE_OPTIONS[name].map((option) => (
            <ToggleGroupItem
              key={option}
              value={option}
              data-testid={testId(test, name, option)}
              className="min-w-0 flex-1 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
            >
              {(labels.options[name] as Record<string, string>)[option]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </Field>
    )

  return (
    // Beside the page where there is room, so each change can be judged on it.
    <Sheet modal={!docked}>
      <SheetTrigger asChild>
        <Button type="button" variant="outline" size="icon" data-testid={test} aria-label={labels.title} title={labels.title}>
          <Palette aria-hidden />
        </Button>
      </SheetTrigger>
      <SheetContent showCloseButton={false} data-docked="narrow" data-testid={testId(test, "panel")} className="gap-0" onInteractOutside={(event) => docked && event.preventDefault()}>
        <SheetHeader className="pr-12">
          <SheetTitle>{labels.title}</SheetTitle>
          <SheetDescription>{labels.description}</SheetDescription>
          <SheetClose asChild>
            <Button type="button" variant="ghost" size="icon-sm" className="absolute top-3 right-3" data-testid={testId(test, "close")} aria-label={labels.close}>
              <X aria-hidden />
            </Button>
          </SheetClose>
        </SheetHeader>
        <div className="grid flex-1 content-start gap-5 overflow-y-auto px-4 pb-4">
          {segment("style")}
          {!hide.includes("preset") && presets.length > 1 && (
            <Field id={`${id}-preset`} label={labels.groups.preset}>
              <div role="radiogroup" aria-labelledby={`${id}-preset`} className="grid grid-cols-2 gap-2">
                {presets.map((preset) => (
                  <label
                    key={preset}
                    className="flex cursor-pointer items-center gap-2 rounded-lg border px-2 py-1.5 text-sm has-checked:border-primary has-checked:ring-1 has-checked:ring-primary has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
                  >
                    <input
                      type="radio"
                      name={`${id}-preset`}
                      value={preset}
                      data-testid={testId(test, "preset", preset)}
                      checked={appearance.preset === preset}
                      onChange={() => setOption("preset", preset)}
                      className="sr-only"
                    />
                    <span
                      data-mark
                      data-swatch={preset}
                      className="grid size-4 shrink-0 place-items-center rounded-full bg-(--swatch) text-background"
                    >
                      {appearance.preset === preset && <Check aria-hidden className="size-3" />}
                    </span>
                    {preset === "neutral" && appearance.style === "macos" ? labels.macosNeutral : labels.options.preset[preset]}
                  </label>
                ))}
              </div>
            </Field>
          )}
          {segment("mode")}
          {appearance.style === "macos" ? (["glass", "motion"] as const).map(segment) : segment("ground")}
          {!hide.includes("font") && (
            <Field id={`${id}-font`} label={labels.groups.font}>
              <Select value={appearance.font} onValueChange={(value) => setOption("font", value as Appearance["font"])}>
                <SelectTrigger data-testid={testId(test, "font")} aria-labelledby={`${id}-font`} className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {APPEARANCE_OPTIONS.font.map((font) => (
                    <SelectItem key={font} data-testid={testId(test, "font", font)} value={font}>
                      {FONT_NAMES[font]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          )}
          {(["scale", "radius", "density", "layout", "navbar", "sidebarVariant", "sidebarMode"] as const).map(segment)}
        </div>
        <SheetFooter className="border-t">
          <Button type="button" variant="outline" data-testid={testId(test, "reset")} onClick={reset}>
            <RotateCcw aria-hidden data-icon="inline-start" />
            {labels.reset}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

function Field({ label, id, children }: { label: string; id: string; children: ReactNode }) {
  return (
    <div className="grid gap-2">
      <span id={id} className="text-sm font-medium">
        {label}
      </span>
      {children}
    </div>
  )
}
