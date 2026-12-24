import { useEffect, useState } from "react"

import { DataTable } from "@/components/data-table"
import { EmptyState, ErrorState } from "@/components/page-states"
import { uiLabels } from "@/lib/labels"

interface Answer {
  rows: string[]
  total: number
}

/** Stands in for the server: it sorts, cuts out one page, and takes a moment. */
async function fetchRequests(search: string): Promise<Answer> {
  const query = new URLSearchParams(search)
  const [page, size, desc, total] = [Number(query.get("page")), Number(query.get("size")), query.has("desc"), 48]
  await new Promise((resolve) => setTimeout(resolve, 400))
  const numbers = Array.from({ length: total }, (_, index) => (desc ? total - index : index + 1))
  return { rows: numbers.slice(page * size, (page + 1) * size).map((number) => `YC-${String(number).padStart(3, "0")}`), total }
}

export default function Example() {
  const [{ page, size, desc }, setQuery] = useState({ page: 0, size: 5, desc: false })
  const [attempt, setAttempt] = useState(0)
  const [answer, setAnswer] = useState<Answer & { to?: string; failed?: boolean }>({ rows: [], total: 0 })

  // Text, not an object: the effect runs again only when it says something else. With the filters in the URL it is `params.toString()`.
  const search = new URLSearchParams({ page: String(page), size: String(size), ...(desc && { desc: "" }) }).toString()
  const question = `${search} ${attempt}`
  useEffect(() => {
    let current = true
    fetchRequests(search).then(
      (found) => current && setAnswer({ ...found, to: question }),
      () => current && setAnswer({ rows: [], total: 0, to: question, failed: true })
    )
    return () => {
      current = false
    }
  }, [search, question])

  return (
    <DataTable
      label="Yêu cầu mua hàng"
      columns={[
        { id: "code", label: "Mã yêu cầu", rowHeader: true, sortable: true, cell: (row) => row },
        { id: "dept", label: "Bộ phận", cell: () => "Sản xuất" },
      ]}
      rows={answer.rows}
      total={answer.total}
      loading={answer.to !== question}
      rowId={(row) => row}
      sort={{ id: "code", desc }}
      onSortChange={(next) => setQuery({ page: 0, size, desc: next.desc })}
      page={page}
      pageSize={size}
      pageSizes={{ options: [5, 10, 20], onChange: (next) => setQuery({ page: 0, size: next, desc }) }}
      onPageChange={(next) => setQuery({ page: next, size, desc })}
      empty={
        answer.failed ? (
          <ErrorState title="Không tải được danh sách" description="Kiểm tra kết nối mạng rồi thử lại." retry={{ label: uiLabels.vi.retry, onClick: () => setAttempt(attempt + 1) }} />
        ) : (
          <EmptyState title="Chưa có yêu cầu nào" />
        )
      }
      labels={uiLabels.vi.dataTable}
    />
  )
}
