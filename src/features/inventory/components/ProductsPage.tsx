import { useId, useMemo, useState } from 'react'
import {
  ArrowDown,
  ArrowLeftRight,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  Download,
  MoreHorizontal,
  PackageSearch,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react'
import { Dialog } from '../../../components/ui/Dialog'
import { Menu, MenuItem, MenuSeparator } from '../../../components/ui/Menu'
import { PageHeader } from '../../../components/ui/PageHeader'
import type { NewProductData, Product } from '../types'
import { categoryLabel, categoryOptions, formatMoney, stockLabel, stockLevel, type StockLevel } from '../productMeta'
import { InventoryForm } from './InventoryForm'
import { StockAdjustDialog } from './StockAdjustDialog'

interface ProductsPageProps {
  products: Product[]
  /** Text coming from the global search box */
  query: string
  onClearQuery: () => void
  onCreate: (data: NewProductData) => void
  onUpdate: (productId: string, changes: NewProductData) => void
  onAdjustStock: (productId: string, delta: number) => void
  onRemove: (productId: string) => void
  /** Receives the rows currently matching search and filters */
  onExport: (products: Product[]) => void
}

type SortKey = 'name' | 'category' | 'price' | 'stock' | 'lastUpdated'
type SortState = { key: SortKey; dir: 'asc' | 'desc' } | null
type DialogState = { kind: 'create' } | { kind: 'edit'; product: Product } | { kind: 'stock'; product: Product } | null

const PAGE_SIZES = [10, 25, 50]

const COLUMNS: { key: SortKey; label: string; className?: string; numeric?: boolean }[] = [
  { key: 'name', label: 'Producto' },
  { key: 'category', label: 'Categoría', className: 'col-md' },
  { key: 'price', label: 'Precio', className: 'col-sm', numeric: true },
  { key: 'stock', label: 'Stock', numeric: true },
]

function compare(a: Product, b: Product, key: SortKey): number {
  const x = a[key]
  const y = b[key]
  if (typeof x === 'number' && typeof y === 'number') return x - y
  return String(x).localeCompare(String(y), 'es', { sensitivity: 'base' })
}

function SortIcon({ state }: { state: 'none' | 'ascending' | 'descending' }) {
  if (state === 'none') return <ChevronsUpDown size={14} aria-hidden="true" className="sort-icon" />
  const Icon = state === 'ascending' ? ArrowUp : ArrowDown
  return <Icon size={14} aria-hidden="true" className="sort-icon sort-icon--active" />
}

const LEVEL_TONE: Record<StockLevel, string> = {
  ok: 'badge--success',
  low: 'badge--warning',
  out: 'badge--danger',
}

export function ProductsPage({
  products,
  query,
  onClearQuery,
  onCreate,
  onUpdate,
  onAdjustStock,
  onRemove,
  onExport,
}: ProductsPageProps) {
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState<'' | StockLevel>('')
  const [sort, setSort] = useState<SortState>(null)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(PAGE_SIZES[0])
  const [dialog, setDialog] = useState<DialogState>(null)
  const uid = useId()

  const categories = useMemo(() => categoryOptions(products).filter((c) => products.some((p) => p.category === c)), [products])

  const visible = useMemo(() => {
    const q = query.toLowerCase().trim()
    const rows = products.filter((p) => {
      if (category && p.category !== category) return false
      if (status && stockLevel(p.stock) !== status) return false
      if (!q) return true
      return [p.name, p.sku, p.supplier, p.category].some((field) => field.toLowerCase().includes(q))
    })
    if (!sort) return rows
    const sign = sort.dir === 'asc' ? 1 : -1
    return [...rows].sort((a, b) => sign * compare(a, b, sort.key))
  }, [products, query, category, status, sort])

  const totalPages = Math.max(1, Math.ceil(visible.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const start = (safePage - 1) * pageSize
  const pageRows = visible.slice(start, start + pageSize)
  const hasFilters = Boolean(category || status || query.trim())

  function toggleSort(key: SortKey) {
    setPage(1)
    setSort((cur) => {
      if (!cur || cur.key !== key) return { key, dir: 'asc' }
      return cur.dir === 'asc' ? { key, dir: 'desc' } : null
    })
  }

  function clearFilters() {
    setCategory('')
    setStatus('')
    setPage(1)
    onClearQuery()
  }

  function ariaSort(key: SortKey) {
    if (sort?.key !== key) return 'none' as const
    return sort.dir === 'asc' ? ('ascending' as const) : ('descending' as const)
  }

  const formId = `${uid}-product-form`

  return (
    <>
      <PageHeader
        title="Productos"
        description={`${products.length} ${products.length === 1 ? 'producto' : 'productos'} en el inventario`}
        actions={
          <>
            <button type="button" className="btn" onClick={() => onExport(visible)} disabled={visible.length === 0}>
              <Download size={16} aria-hidden="true" />
              Exportar
            </button>
            <button type="button" className="btn btn--primary" onClick={() => setDialog({ kind: 'create' })}>
              <Plus size={16} aria-hidden="true" />
              Nuevo producto
            </button>
          </>
        }
      />

      <section className="card table-card" aria-label="Listado de productos">
        <div className="toolbar">
          <div className="toolbar__filters">
            <label className="sr-only" htmlFor={`${uid}-category`}>
              Filtrar por categoría
            </label>
            <select
              id={`${uid}-category`}
              className="select select--auto"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value)
                setPage(1)
              }}
            >
              <option value="">Todas las categorías</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {categoryLabel(c)}
                </option>
              ))}
            </select>

            <label className="sr-only" htmlFor={`${uid}-status`}>
              Filtrar por estado
            </label>
            <select
              id={`${uid}-status`}
              className="select select--auto"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value as '' | StockLevel)
                setPage(1)
              }}
            >
              <option value="">Todos los estados</option>
              <option value="ok">En stock</option>
              <option value="low">Stock bajo</option>
              <option value="out">Agotado</option>
            </select>

            {query.trim() && (
              <span className="chip">
                Búsqueda: <strong>{query.trim()}</strong>
                <button type="button" className="chip__remove" onClick={onClearQuery} aria-label="Quitar búsqueda">
                  <X size={12} aria-hidden="true" />
                </button>
              </span>
            )}

            {hasFilters && (
              <button type="button" className="link-button" onClick={clearFilters}>
                Limpiar filtros
              </button>
            )}
          </div>
        </div>

        {products.length === 0 ? (
          <div className="empty">
            <span className="empty__icon">
              <PackageSearch size={22} aria-hidden="true" />
            </span>
            <h2>Aún no hay productos</h2>
            <p>Crea el primero para empezar a registrar existencias.</p>
            <button type="button" className="btn btn--primary" onClick={() => setDialog({ kind: 'create' })}>
              <Plus size={16} aria-hidden="true" />
              Nuevo producto
            </button>
          </div>
        ) : visible.length === 0 ? (
          <div className="empty">
            <span className="empty__icon">
              <PackageSearch size={22} aria-hidden="true" />
            </span>
            <h2>Sin resultados</h2>
            <p>Ningún producto coincide con la búsqueda o los filtros.</p>
            <button type="button" className="btn" onClick={clearFilters}>
              Limpiar filtros
            </button>
          </div>
        ) : (
          <>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    {COLUMNS.map((column) => (
                      <th
                        key={column.key}
                        scope="col"
                        aria-sort={ariaSort(column.key)}
                        className={[column.className, column.numeric ? 'num' : ''].filter(Boolean).join(' ')}
                      >
                        <button type="button" className="sort-button" onClick={() => toggleSort(column.key)}>
                          {column.label}
                          <SortIcon state={ariaSort(column.key)} />
                        </button>
                      </th>
                    ))}
                    <th scope="col">Estado</th>
                    <th scope="col" className="col-xl">
                      Proveedor
                    </th>
                    <th scope="col" aria-sort={ariaSort('lastUpdated')} className="col-lg">
                      <button type="button" className="sort-button" onClick={() => toggleSort('lastUpdated')}>
                        Actualizado
                        <SortIcon state={ariaSort('lastUpdated')} />
                      </button>
                    </th>
                    <th scope="col" className="actions-col">
                      <span className="sr-only">Acciones</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((product) => (
                    <tr key={product.id}>
                      <td>
                        <div className="product-cell">
                          {product.imageUrl ? (
                            <img className="thumb" src={product.imageUrl} alt="" />
                          ) : (
                            <span className="thumb thumb--placeholder" aria-hidden="true">
                              {product.name.charAt(0).toUpperCase()}
                            </span>
                          )}
                          <div className="product-cell__text">
                            <span className="product-cell__name">{product.name}</span>
                            <span className="product-cell__sku">{product.sku}</span>
                          </div>
                        </div>
                      </td>
                      <td className="col-md">
                        <span className="badge">{categoryLabel(product.category)}</span>
                      </td>
                      <td className="num col-sm mono">{formatMoney(product.price)}</td>
                      <td className="num mono">{product.stock}</td>
                      <td>
                        <span className={`badge ${LEVEL_TONE[stockLevel(product.stock)]}`}>
                          <span className="badge__dot" aria-hidden="true" />
                          {stockLabel(product.stock)}
                        </span>
                      </td>
                      <td className="col-xl muted">{product.supplier}</td>
                      <td className="col-lg muted mono">{product.lastUpdated}</td>
                      <td className="actions-col">
                        <Menu
                          label={`Acciones de ${product.name}`}
                          trigger={<MoreHorizontal size={18} aria-hidden="true" />}
                          triggerClassName="btn btn--ghost btn--icon btn--sm"
                        >
                          <MenuItem icon={<Pencil size={16} aria-hidden="true" />} onSelect={() => setDialog({ kind: 'edit', product })}>
                            Editar
                          </MenuItem>
                          <MenuItem
                            icon={<ArrowLeftRight size={16} aria-hidden="true" />}
                            onSelect={() => setDialog({ kind: 'stock', product })}
                          >
                            Ajustar stock
                          </MenuItem>
                          <MenuSeparator />
                          <MenuItem danger icon={<Trash2 size={16} aria-hidden="true" />} onSelect={() => onRemove(product.id)}>
                            Eliminar
                          </MenuItem>
                        </Menu>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <nav className="pagination" aria-label="Paginación">
              <div className="pagination__size">
                <label htmlFor={`${uid}-size`}>Filas por página</label>
                <select
                  id={`${uid}-size`}
                  className="select select--auto select--sm"
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value))
                    setPage(1)
                  }}
                >
                  {PAGE_SIZES.map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </div>
              <p className="pagination__range" aria-live="polite">
                {start + 1}-{Math.min(start + pageSize, visible.length)} de {visible.length}
              </p>
              <div className="pagination__buttons">
                <button
                  type="button"
                  className="btn btn--icon btn--sm"
                  onClick={() => setPage(safePage - 1)}
                  disabled={safePage === 1}
                  aria-label="Página anterior"
                >
                  <ChevronLeft size={16} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="btn btn--icon btn--sm"
                  onClick={() => setPage(safePage + 1)}
                  disabled={safePage === totalPages}
                  aria-label="Página siguiente"
                >
                  <ChevronRight size={16} aria-hidden="true" />
                </button>
              </div>
            </nav>
          </>
        )}
      </section>

      {dialog?.kind === 'create' && (
        <Dialog
          title="Nuevo producto"
          description="Completa los datos del producto y su stock inicial."
          onClose={() => setDialog(null)}
          footer={
            <>
              <button type="button" className="btn" onClick={() => setDialog(null)}>
                Cancelar
              </button>
              <button type="submit" form={formId} className="btn btn--primary">
                Crear producto
              </button>
            </>
          }
        >
          <InventoryForm
            formId={formId}
            products={products}
            onSubmit={(data) => {
              onCreate(data)
              setDialog(null)
            }}
          />
        </Dialog>
      )}

      {dialog?.kind === 'edit' && (
        <Dialog
          title="Editar producto"
          description={dialog.product.sku}
          onClose={() => setDialog(null)}
          footer={
            <>
              <button type="button" className="btn" onClick={() => setDialog(null)}>
                Cancelar
              </button>
              <button type="submit" form={formId} className="btn btn--primary">
                Guardar cambios
              </button>
            </>
          }
        >
          <InventoryForm
            formId={formId}
            products={products}
            initial={dialog.product}
            onSubmit={(data) => {
              onUpdate(dialog.product.id, data)
              setDialog(null)
            }}
          />
        </Dialog>
      )}

      {dialog?.kind === 'stock' && (
        <StockAdjustDialog
          product={dialog.product}
          onClose={() => setDialog(null)}
          onApply={(delta) => {
            onAdjustStock(dialog.product.id, delta)
            setDialog(null)
          }}
        />
      )}
    </>
  )
}
