import { Pencil } from "lucide-react"
import { useState } from "react"
import { Link, useParams } from "react-router"

import { Callout } from "@/components/callout"
import { DataTable, type DataTableColumn } from "@/components/data-table"
import { DetailList } from "@/components/detail-panel"
import { ErrorPage } from "@/components/error-page"
import { PageHeader } from "@/components/page-header"
import { EmptyState } from "@/components/page-states"
import { SecretValue } from "@/components/secret-value"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useI18n } from "@/i18n/use-i18n"
import { PAGE_SIZES } from "@/lib/use-filters"
import { flagOf } from "@/orders/logic"
import { OrderBadge } from "@/orders/order-badge"
import type { PurchaseOrder } from "@/orders/types"
import { useOrders } from "@/orders/use-orders"

import { ordersBySupplier } from "./logic"
import { RESTRICTED_SUPPLIER } from "./sample-suppliers"
import { SupplierBadge } from "./supplier-badge"
import { SupplierFormDialog } from "./supplier-form-dialog"
import type { Supplier } from "./types"
import { useSuppliers } from "./use-suppliers"
import { cn } from "@/lib/utils"

export function SupplierDetailPage() {
  const { code = "" } = useParams()
  const { t, ui } = useI18n()
  const { suppliers } = useSuppliers()
  const supplier = suppliers.find((item) => item.code === code)
  if (supplier) return <SupplierDetail key={code} supplier={supplier} />

  const forbidden = code === RESTRICTED_SUPPLIER
  return (
    <ErrorPage
      kind={forbidden ? "forbidden" : "notFound"}
      title={
        forbidden ? t("suppliers.forbidden") : t("suppliers.notFound", { code })
      }
      description={(forbidden ? ui.forbidden : ui.notFound).description}
    >
      <Link
        data-testid="supplier-not-found-back"
        to="/suppliers"
        className={cn(buttonVariants({ variant: "outline" }))}
      >
        {t("suppliers.back")}
      </Link>
    </ErrorPage>
  )
}

function SupplierDetail({ supplier }: { supplier: Supplier }) {
  const { t, ui, money, date } = useI18n()
  const { setActive } = useSuppliers()
  const { orders, left } = useOrders()
  const [editing, setEditing] = useState(false)
  const [sort, setSort] = useState({ id: "createdAt", desc: true })
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(PAGE_SIZES[0])
  const own = orders.filter((order) => order.supplierCode === supplier.code)
  const approved = ordersBySupplier(own).get(supplier.code)?.approved ?? []
  const active = supplier.status === "active"

  const columns: DataTableColumn<PurchaseOrder>[] = [
    {
      id: "code",
      label: t("orders.code"),
      rowHeader: true,
      compare: (a, b) => a.code.localeCompare(b.code),
      cell: (order) => (
        <Link
          data-testid={`supplier-order-open-${order.code}`}
          className="underline-offset-4 hover:underline"
          to={`/purchase-orders/${order.code}`}
        >
          {order.code}
        </Link>
      ),
    },
    {
      id: "createdAt",
      label: t("quick.created"),
      compare: (a, b) => a.createdAt.localeCompare(b.createdAt),
      cell: (order) => (
        <span className="tabular-nums">{date(order.createdAt)}</span>
      ),
    },
    {
      id: "amount",
      label: t("orders.amount"),
      align: "right",
      cell: (order) => money(order.amount, order.currency),
    },
    {
      id: "status",
      label: t("orders.status"),
      cell: (order) => <OrderBadge flag={flagOf(order, left)} />,
    },
  ]

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        back={{
          href: "/suppliers",
          label: t("suppliers.back"),
          renderLink: ({ href, ...rest }) => <Link to={href} {...rest} />,
        }}
        title={supplier.name}
        description={`${supplier.code} · ${supplier.categories.map((name) => t(`category.${name}`)).join(", ")}`}
        meta={<SupplierBadge status={supplier.status} />}
        actions={
          <>
            <Button
              data-testid="supplier-toggle-active"
              variant="outline"
              onClick={() => setActive(supplier.code, !active)}
            >
              {active ? t("suppliers.deactivate") : t("suppliers.activate")}
            </Button>
            <Button
              data-testid="supplier-edit"
              onClick={() => setEditing(true)}
            >
              <Pencil aria-hidden data-icon="inline-start" />
              {t("suppliers.editShort")}
            </Button>
          </>
        }
      />

      {!active && (
        <Callout
          data-testid="supplier-inactive"
          tone="warning"
          title={t("suppliers.inactiveTitle")}
        >
          {t("suppliers.inactiveBody")}
        </Callout>
      )}

      <div className="grid items-start gap-4 lg:grid-cols-3 [&>*]:min-w-0">
        <Card>
          <CardHeader>
            <CardTitle>{t("suppliers.info")}</CardTitle>
          </CardHeader>
          <CardContent>
            <DetailList
              data-testid="supplier-details"
              items={[
                { label: t("suppliers.contact"), value: supplier.contact },
                {
                  label: t("suppliers.phone"),
                  value: (
                    <a
                      data-testid="supplier-phone"
                      className="underline-offset-4 hover:underline"
                      href={`tel:${supplier.phone.replace(/[^\d+]/g, "")}`}
                    >
                      {supplier.phone}
                    </a>
                  ),
                },
                {
                  label: t("suppliers.email"),
                  value: supplier.email ? (
                    <a
                      data-testid="supplier-email"
                      className="break-all underline-offset-4 hover:underline"
                      href={`mailto:${supplier.email}`}
                    >
                      {supplier.email}
                    </a>
                  ) : (
                    "–"
                  ),
                },
                { label: t("suppliers.taxId"), value: supplier.taxId ?? "–" },
                { label: t("suppliers.currency"), value: supplier.currency },
                {
                  label: t("suppliers.bankAccount"),
                  value: supplier.bankAccount ? (
                    <SecretValue
                      data-testid="supplier-bank-account"
                      label={t("suppliers.bankAccount")}
                      value={supplier.bankAccount}
                      labels={ui.secretValue}
                    />
                  ) : (
                    "–"
                  ),
                },
                {
                  label: t("suppliers.paymentDays"),
                  value: t("suppliers.daysCount", {
                    count: supplier.paymentDays,
                  }),
                },
                {
                  label: t("suppliers.approved"),
                  value:
                    approved
                      .map((sum) => money(sum.amount, sum.currency))
                      .join(" + ") || "–",
                },
                ...(supplier.note
                  ? [{ label: t("suppliers.note"), value: supplier.note }]
                  : []),
              ]}
            />
          </CardContent>
        </Card>
        <div className="grid gap-3 lg:col-span-2">
          <h2 className="font-medium">{t("orders.title")}</h2>
          <DataTable
            data-testid="supplier-orders"
            label={t("orders.title")}
            columns={columns}
            rows={own}
            rowId={(order) => order.code}
            sort={sort}
            onSortChange={setSort}
            page={page}
            onPageChange={setPage}
            pageSize={pageSize}
            pageSizes={{
              options: PAGE_SIZES,
              onChange: (size) => {
                setPageSize(size)
                setPage(0)
              },
            }}
            empty={<EmptyState title={t("suppliers.noOrders")} />}
            labels={ui.dataTable}
          />
        </div>
      </div>

      <SupplierFormDialog
        open={editing}
        supplier={supplier}
        onClose={() => setEditing(false)}
      />
    </div>
  )
}
