import { zodResolver } from "@hookform/resolvers/zod"
import {
  CircleAlert,
  CircleCheck,
  CircleX,
  Package,
  Pencil,
  Plus,
  Truck,
  Warehouse,
  type LucideIcon,
} from "lucide-react"
import { useMemo, useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { ChoiceCards } from "@/components/choice-cards"
import { ComboboxInput } from "@/components/combobox-input"
import { FacetFilter } from "@/components/facet-filter"
import { FilterBar, type ActiveFilter } from "@/components/filter-bar"
import { FormDialog } from "@/components/form-dialog"
import { FormField } from "@/components/form-field"
import { FormGrid } from "@/components/form-layout"
import { ImageUpload } from "@/components/image-upload"
import { MediaCard } from "@/components/media-card"
import { Meter } from "@/components/meter"
import { NumberInput } from "@/components/number-input"
import { PageHeader } from "@/components/page-header"
import { EmptyState } from "@/components/page-states"
import { Pagination } from "@/components/pagination"
import { SegmentedControl } from "@/components/segmented-control"
import { SelectInput } from "@/components/select-input"
import { StatusBadge, type StatusTone } from "@/components/status-badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useI18n } from "@/i18n/use-i18n"
import { foldText } from "@/lib/form-values"
import { notify } from "@/lib/notify"
import { useFilters } from "@/lib/use-filters"
import { CATEGORIES } from "@/suppliers/types"
import { useSuppliers } from "@/suppliers/use-suppliers"

import { useApp, useText } from "@/app/context"
import { shellText } from "@/app/shell-text"
import {
  DELIVERIES,
  STOCK_LEVELS,
  stockLevel,
  type Product,
} from "./data/products"
import { SearchBox } from "./parts"
import { useAppData } from "./state"
import { stockText } from "./text/stock"

const LOOK: Record<
  (typeof STOCK_LEVELS)[number],
  { tone: StatusTone; icon: LucideIcon }
> = {
  enough: { tone: "success", icon: CircleCheck },
  low: { tone: "warning", icon: CircleAlert },
  out: { tone: "danger", icon: CircleX },
}
const LEVELS = ["all", ...STOCK_LEVELS] as const
const ON_ONE_PAGE = 8

export function ProductsPage() {
  const t = useText(stockText)
  const { t: word } = useI18n()
  const { pages } = useText(shellText)
  const { ui, format } = useApp()
  const { products, setProducts } = useAppData()
  const { suppliers } = useSuppliers()
  const filters = useFilters()
  // The product outlives closing, so the title does not change while the dialog fades out.
  const [form, setForm] = useState<{ open: boolean; id?: string }>({
    open: false,
  })

  const query = filters.text("q")
  const level =
    LEVELS.find((name) => name === filters.text("level")) ?? LEVELS[0]
  const categories = filters.list("category")
  const supplierName = (code: string) =>
    suppliers.find((supplier) => supplier.code === code)?.name ?? code
  const scoped = products.filter(
    (product) =>
      (categories.length === 0 || categories.includes(product.category)) &&
      foldText(`${product.id} ${product.name}`).includes(foldText(query.trim()))
  )
  const inLevel = (name: (typeof LEVELS)[number]) =>
    scoped.filter((product) => name === "all" || stockLevel(product) === name)
  const found = inLevel(level)
  const pageCount = Math.max(1, Math.ceil(found.length / ON_ONE_PAGE))
  const page = Math.min(filters.page, pageCount - 1)
  const clear = () => filters.set({ q: null, category: null, level: null })
  const active: ActiveFilter[] = [
    ...(query
      ? [{ id: "q", label: query, onRemove: () => filters.set({ q: null }) }]
      : []),
    ...CATEGORIES.filter((name) => categories.includes(name)).map((name) => ({
      id: name,
      label: `${t.category}: ${word(`category.${name}`)}`,
      onRemove: () =>
        filters.set({
          category: categories.filter((other) => other !== name).join(),
        }),
    })),
  ]

  return (
    <div className="grid gap-5 [&>*]:min-w-0">
      <PageHeader
        title={pages["/products"]}
        description={t.productsHint(
          format.number(products.length),
          format.number(
            products.filter((product) => stockLevel(product) !== "enough")
              .length
          )
        )}
        actions={
          <Button
            data-testid="product-add"
            onClick={() => setForm({ open: true })}
          >
            <Plus aria-hidden data-icon="inline-start" />
            {t.addProduct}
          </Button>
        }
      />
      <FilterBar active={active} onClear={clear} labels={ui.filterBar}>
        <SearchBox
          data-testid="products-search"
          label={t.searchProducts}
          value={query}
          onChange={(q) => filters.set({ q })}
        />
        <FacetFilter
          data-testid="products-category"
          label={t.category}
          options={CATEGORIES.map((name) => ({
            value: name,
            label: word(`category.${name}`),
          }))}
          value={categories}
          onChange={(next) => filters.set({ category: next.join() })}
          labels={ui.facetFilter}
        />
        <SegmentedControl
          data-testid="products-level"
          label={t.level}
          options={LEVELS.map((name) => ({
            value: name,
            label: t.levels[name],
            count: inLevel(name).length,
          }))}
          value={level}
          onChange={(name) =>
            filters.set({ level: name === "all" ? null : name })
          }
        />
      </FilterBar>
      {found.length === 0 ? (
        <EmptyState title={t.noProducts}>
          <Button
            data-testid="products-clear-filters"
            variant="outline"
            onClick={clear}
          >
            {ui.filterBar.clear}
          </Button>
        </EmptyState>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {found
            .slice(page * ON_ONE_PAGE, (page + 1) * ON_ONE_PAGE)
            .map((product) => {
              const stock = stockLevel(product)
              return (
                <li key={product.id} className="grid min-w-0">
                  <MediaCard
                    data-testid={`product-${product.id}`}
                    level={2}
                    image={product.image ?? undefined}
                    icon={Package}
                    title={product.name}
                    description={`${product.id} · ${supplierName(product.supplierCode)}`}
                    badge={
                      <StatusBadge {...LOOK[stock]}>
                        {t.levels[stock]}
                      </StatusBadge>
                    }
                    actions={
                      <Button
                        data-testid={`product-edit-${product.id}`}
                        variant="outline"
                        aria-label={t.editNamed(product.name)}
                        onClick={() => setForm({ open: true, id: product.id })}
                      >
                        <Pencil aria-hidden data-icon="inline-start" />
                        {t.edit}
                      </Button>
                    }
                  >
                    <Meter
                      data-testid={`product-stock-${product.id}`}
                      label={t.inStock}
                      value={product.left}
                      max={product.full}
                      text={t.amount(
                        format.number(product.left),
                        format.number(product.full),
                        product.unit
                      )}
                      tone={stock === "enough" ? "neutral" : LOOK[stock].tone}
                    />
                  </MediaCard>
                </li>
              )
            })}
        </ul>
      )}
      {pageCount > 1 && (
        <Pagination
          data-testid="products-pagination"
          page={page}
          count={pageCount}
          onChange={filters.onPageChange}
          labels={ui.dataTable}
          className="justify-self-end"
        />
      )}
      <ProductForm
        open={form.open}
        product={products.find((product) => product.id === form.id)}
        onClose={() => setForm((current) => ({ ...current, open: false }))}
        onSave={(values) => {
          setProducts((all) =>
            form.id
              ? all.map((product) =>
                  product.id === form.id ? { ...product, ...values } : product
                )
              : [
                  {
                    ...values,
                    id: `HH-${Math.max(...all.map(({ id }) => Number(id.slice(3)))) + 1}`,
                  },
                  ...all,
                ]
          )
          notify.success(t.saved(values.name))
        }}
      />
    </div>
  )
}

type ProductValues = Omit<Product, "id">
interface ProductInput extends Omit<ProductValues, "left" | "full"> {
  left: number | null
  full: number | null
}

const NEW_PRODUCT: ProductInput = {
  name: "",
  supplierCode: "",
  category: "materials",
  left: 0,
  full: null,
  unit: "",
  delivery: "ship",
  image: null,
}

/** Keeps the picture in this browser tab. Replace with a request to the server, which returns the picture's address. */
async function sampleImageUpload(
  file: File,
  {
    onProgress,
    signal,
  }: { onProgress: (ratio: number) => void; signal: AbortSignal }
) {
  for (const ratio of [0.3, 0.7, 1]) {
    await new Promise((resolve) => setTimeout(resolve, 100))
    signal.throwIfAborted()
    onProgress(ratio)
  }
  return URL.createObjectURL(file)
}

function ProductForm({
  open,
  product,
  onClose,
  onSave,
}: {
  open: boolean
  product?: Product
  onClose: () => void
  onSave: (values: ProductValues) => void
}) {
  const t = useText(stockText)
  const { t: word } = useI18n()
  const { ui, format } = useApp()
  const { suppliers } = useSuppliers()
  const schema = useMemo(
    () =>
      z
        .object({
          name: z.string().trim().min(1, t.nameNeeded),
          supplierCode: z.string().min(1, t.supplierNeeded),
          category: z.enum(CATEGORIES),
          left: z.number({ error: t.leftNeeded }).min(0, t.leftNeeded),
          full: z.number({ error: t.fullNeeded }).positive(t.fullNeeded),
          unit: z.string().trim().min(1, t.unitNeeded),
          delivery: z.enum(DELIVERIES),
          image: z.string().nullable(),
        })
        .refine(({ left, full }) => left <= full, {
          path: ["left"],
          error: t.tooMuch,
        }),
    [t]
  )
  const values = product ?? NEW_PRODUCT
  const { control, handleSubmit, reset, formState } = useForm<
    ProductInput,
    unknown,
    ProductValues
  >({
    resolver: zodResolver(schema) as never,
    mode: "onTouched",
    values,
  })
  const close = () => {
    reset(values)
    onClose()
  }
  return (
    <FormDialog
      data-testid="product-form"
      open={open}
      title={product ? t.editProduct : t.addProduct}
      dirty={formState.isDirty}
      onClose={close}
      onSubmit={() =>
        void handleSubmit((output) => {
          onSave(output)
          close()
        })()
      }
      labels={{
        ...ui.formDialog,
        submit: product ? t.save : t.addProduct,
      }}
    >
      <FormGrid>
        <FormField
          control={control}
          name="image"
          label={t.picture}
          note={ui.optional}
          className="sm:col-span-2"
        >
          {({ id, value, onChange, disabled, ...props }) => (
            <ImageUpload
              id={id}
              value={value}
              onChange={onChange}
              disabled={disabled}
              data-testid={props["data-testid"]}
              aria-invalid={props["aria-invalid"]}
              aria-describedby={props["aria-describedby"]}
              upload={sampleImageUpload}
              accept={[".jpg", ".jpeg", ".png"]}
              maxMegabytes={2}
              labels={{
                ...ui.imageUpload,
                name: t.picture,
                hint: t.pictureHint,
              }}
            />
          )}
        </FormField>
        <FormField
          control={control}
          name="name"
          label={t.name}
          className="sm:col-span-2"
        >
          {(props) => <Input {...props} />}
        </FormField>
        <FormField control={control} name="supplierCode" label={t.supplier}>
          {(props) => (
            <ComboboxInput
              {...props}
              options={suppliers.map(({ code, name }) => ({
                value: code,
                label: name,
              }))}
              labels={{
                placeholder: t.chooseSupplier,
                search: t.findSupplier,
                empty: t.noSupplier,
              }}
            />
          )}
        </FormField>
        <FormField control={control} name="category" label={t.category}>
          {(props) => (
            <SelectInput
              {...props}
              options={CATEGORIES.map((name) => ({
                value: name,
                label: word(`category.${name}`),
              }))}
            />
          )}
        </FormField>
        <FormField control={control} name="left" label={t.left}>
          {(props) => <NumberInput {...props} locale={format.intl} />}
        </FormField>
        <FormField control={control} name="full" label={t.full}>
          {(props) => <NumberInput {...props} locale={format.intl} />}
        </FormField>
        <FormField control={control} name="unit" label={t.unit}>
          {(props) => <Input {...props} />}
        </FormField>
        <FormField
          control={control}
          name="delivery"
          label={t.delivery}
          className="sm:col-span-2"
        >
          {(props) => (
            <ChoiceCards
              {...props}
              label={t.delivery}
              options={DELIVERIES.map((name) => ({
                value: name,
                label: t.deliveries[name].label,
                description: t.deliveries[name].hint,
                icon: name === "ship" ? Truck : Warehouse,
              }))}
            />
          )}
        </FormField>
      </FormGrid>
    </FormDialog>
  )
}
