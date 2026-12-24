import { Meter } from "@/components/meter"

export default function Example() {
  return (
    <div className="grid w-full max-w-md gap-4">
      <Meter label="Kho Bình Dương" value={18} max={24} text="18 / 24 kệ" />
      <Meter label="Kho Long An" value={23} max={24} text="23 / 24 kệ, sắp đầy" tone="warning" />
    </div>
  )
}
