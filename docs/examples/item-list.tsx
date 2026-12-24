import { Item, ItemList } from "@/components/item-list"
import { PersonAvatar } from "@/components/person"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const ORDERS = [
  { code: "PO-1042", person: "Lê Quang Huy", amount: "186.400.000 VND" },
  { code: "PO-1043", person: "Nguyễn Thu Hà", amount: "24.900.000 VND" },
  { code: "PO-1044", person: "Trần Đức Anh", amount: "8.150.000 VND" },
]

export default function Example() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Đơn mới nhất</CardTitle>
      </CardHeader>
      <CardContent>
        <ItemList label="Đơn mới nhất">
          {ORDERS.map(({ code, person, amount }) => (
            <Item key={code} leading={<PersonAvatar name={person} />} title={person} description={code} trailing={amount} />
          ))}
        </ItemList>
      </CardContent>
    </Card>
  )
}
