import { Person, PersonAvatar } from "@/components/person"

export default function Example() {
  return (
    <div className="flex flex-wrap items-center gap-8">
      <Person name="Lê Quang Huy" detail="Phòng sản xuất" />
      <Person name="Phạm Gia Linh" detail="Phòng mua hàng" online="đang trực tuyến" />
      <PersonAvatar name="Nguyễn Thu Hà" />
    </div>
  )
}
