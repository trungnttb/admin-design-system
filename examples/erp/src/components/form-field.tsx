import { useId, type ReactElement, type Ref } from "react"
import { useController, type Control, type FieldPath, type FieldPathValue, type FieldValues } from "react-hook-form"

import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { testId, type TestIdProps } from "@/lib/test-id"

export interface FieldControlProps<Value> {
  id: string
  name: string
  ref: Ref<never>
  value: Value
  /** Takes the new value, or the change event of a native control. */
  onChange: (value: unknown) => void
  onBlur: () => void
  disabled?: boolean
  "aria-invalid": boolean
  "aria-required": boolean
  "aria-describedby": string | undefined
  "data-testid": string
}

export interface FormFieldProps<Values extends FieldValues, Name extends FieldPath<Values>, Output> extends TestIdProps {
  control: Control<Values, unknown, Output>
  name: Name
  label: string
  /** Beside the label: "optional". A field without a note is required. */
  note?: string
  hint?: string
  className?: string
  labelClassName?: string
  children: (props: FieldControlProps<FieldPathValue<Values, Name>>) => ReactElement
}

/** Ties a label, hint and error to one control. Spread the props it passes on that control. */
export function FormField<Values extends FieldValues, Name extends FieldPath<Values>, Output>({
  control,
  name,
  label,
  note,
  hint,
  className,
  labelClassName,
  "data-testid": test = testId("field", name),
  children,
}: FormFieldProps<Values, Name, Output>) {
  const { field, fieldState } = useController({ control, name })
  const id = useId()
  const error = fieldState.error?.message
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ")

  return (
    <Field data-testid={testId(test, "group")} className={className} data-invalid={fieldState.invalid || undefined}>
      <FieldLabel htmlFor={id} className={labelClassName}>
        {label}
        {note && <span className="font-normal text-muted-foreground">{note}</span>}
      </FieldLabel>
      {children({
        ...field,
        ref: field.ref as Ref<never>,
        id,
        "aria-invalid": fieldState.invalid,
        "aria-required": note === undefined,
        "aria-describedby": describedBy || undefined,
        "data-testid": test,
      })}
      {hint && <FieldDescription data-testid={testId(test, "hint")} id={`${id}-hint`}>{hint}</FieldDescription>}
      {error && <FieldError data-testid={testId(test, "error")} id={`${id}-error`}>{error}</FieldError>}
    </Field>
  )
}
