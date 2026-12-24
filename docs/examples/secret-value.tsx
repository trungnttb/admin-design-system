import { SecretValue } from "@/components/secret-value"
import { uiLabels } from "@/lib/labels"

export default function Example() {
  return <SecretValue className="text-lg font-semibold" label="Lương thực nhận tháng 12" value="18.450.000 VND" labels={uiLabels.vi.secretValue} />
}
