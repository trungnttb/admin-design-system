import { RankedBars } from "@/components/meter"

const VENDORS = [
  { id: "NCC-01", label: "Thép Minh Khoa", value: 186_400_000 },
  { id: "NCC-02", label: "Hóa chất Đông Lâm", value: 142_000_000 },
  { id: "NCC-03", label: "Bao bì Lộc Thịnh", value: 58_750_000 },
  { id: "NCC-04", label: "Điện lạnh Tân Việt Hà", value: 21_300_000 },
]
const money = new Intl.NumberFormat("vi-VN")

export default function Example() {
  return (
    <RankedBars
      className="w-full max-w-lg"
      label="Nhà cung cấp chi nhiều nhất tháng 12"
      items={VENDORS.map((vendor) => ({ ...vendor, text: `${money.format(vendor.value)} VND`, href: `#${vendor.id}` }))}
      renderLink={({ href, ...rest }) => <a href={href} {...rest} />}
    />
  )
}
