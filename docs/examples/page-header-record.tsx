import { CircleCheck } from "lucide-react"

import { PageHeader } from "@/components/page-header"
import { PersonAvatar } from "@/components/person"
import { StatusBadge } from "@/components/status-badge"
import { Button } from "@/components/ui/button"

export default function Example() {
  return (
    <PageHeader
      className="w-full"
      leading={<PersonAvatar name="Phạm Thu Hà" className="size-12" />}
      title="Phạm Thu Hà"
      description="NV-021, Trưởng phòng Mua hàng"
      meta={
        <StatusBadge tone="success" icon={CircleCheck}>
          Đang làm việc
        </StatusBadge>
      }
      facts={[
        { id: "since", label: "Vào làm", value: "04/03/2021" },
        { id: "leave", label: "Phép còn lại", value: "6 ngày" },
        { id: "manager", label: "Quản lý", value: "Phạm Gia Linh" },
      ]}
      actions={<Button data-testid="profile-edit">Sửa hồ sơ</Button>}
      back={{ href: "#people", label: "Nhân viên", renderLink: ({ href, ...rest }) => <a href={href} {...rest} /> }}
    />
  )
}
