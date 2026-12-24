import { Truck, Warehouse } from "lucide-react"
import { useForm } from "react-hook-form"

import { ChoiceCards } from "@/components/choice-cards"
import { FormField } from "@/components/form-field"

export default function Example() {
  const { control } = useForm<{ delivery: "" | "ship" | "pickup" }>({ defaultValues: { delivery: "ship" } })
  return (
    <form className="w-full">
      <FormField control={control} name="delivery" label="Cách nhận hàng">
        {(props) => (
          <ChoiceCards
            {...props}
            label="Cách nhận hàng"
            options={[
              { value: "ship", label: "Nhà cung cấp giao", description: "Giao tới kho Bình Dương trong 3 ngày", icon: Truck },
              { value: "pickup", label: "Tự đến lấy", description: "Lấy tại kho của nhà cung cấp, không tính phí", icon: Warehouse },
            ]}
          />
        )}
      </FormField>
    </form>
  )
}
