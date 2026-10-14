import { useMemo, type ReactNode } from 'react'
import { BarChart3 } from 'lucide-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { PageHeader } from '../../../components/ui/PageHeader'
import { categoryLabel, formatMoney } from '../productMeta'
import type { Product } from '../types'

interface ReportsPageProps {
  products: Product[]
}

const SERIES = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)', 'var(--chart-6)']

const tick = { fontSize: 11, fill: 'var(--text-muted)', fontFamily: 'var(--mono)' }

const tooltipProps = {
  contentStyle: {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 6,
    boxShadow: 'var(--shadow-pop)',
    fontSize: 12,
    color: 'var(--text)',
  },
  labelStyle: { color: 'var(--text)', fontWeight: 600 },
  itemStyle: { color: 'var(--text-muted)' },
}

const AXIS_LABEL_MAX = 24

/** Keeps the start and the end of long names so near-duplicates ("... S10" vs "... S20") stay distinguishable. */
function axisLabel(name: string) {
  if (name.length <= AXIS_LABEL_MAX) return name
  return `${name.slice(0, 13).trimEnd()}…${name.slice(-10).trimStart()}`
}

function ChartCard({ title, summary, children }: { title: string; summary: string; children: ReactNode }) {
  return (
    <section className="card chart-card">
      <h2>{title}</h2>
      <div role="img" aria-label={`${title}. ${summary}`}>
        {children}
      </div>
    </section>
  )
}

export function ReportsPage({ products }: ReportsPageProps) {
  const reduceMotion = typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)

  const data = useMemo(() => {
    const topStock = [...products]
      .sort((a, b) => b.stock - a.stock)
      .slice(0, 6)
      .map((p) => ({ name: p.name, stock: p.stock }))

    const byCategory = new Map<string, { name: string; count: number; value: number }>()
    for (const p of products) {
      const entry = byCategory.get(p.category) ?? { name: categoryLabel(p.category), count: 0, value: 0 }
      entry.count += 1
      entry.value += p.price * p.stock
      byCategory.set(p.category, entry)
    }
    const categories = [...byCategory.values()].sort((a, b) => b.value - a.value)

    const valueByProduct = [...products]
      .sort((a, b) => a.price - b.price)
      .map((p, i) => ({ idx: i + 1, name: p.name, value: Math.round(p.price * p.stock) }))

    return { topStock, categories, valueByProduct }
  }, [products])

  if (products.length === 0) {
    return (
      <>
        <PageHeader title="Informes" description="Valor y distribución del inventario." />
        <div className="card empty">
          <span className="empty__icon">
            <BarChart3 size={22} aria-hidden="true" />
          </span>
          <h2>Sin datos para mostrar</h2>
          <p>Los gráficos aparecerán cuando haya productos en el inventario.</p>
        </div>
      </>
    )
  }

  const animation = { isAnimationActive: !reduceMotion, animationDuration: 400 }

  return (
    <>
      <PageHeader title="Informes" description="Valor y distribución del inventario." />

      <div className="chart-grid">
        <ChartCard
          title="Productos con más stock"
          summary={data.topStock.map((d) => `${d.name}: ${d.stock} unidades`).join('; ')}
        >
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data.topStock} layout="vertical" margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid horizontal={false} stroke="var(--chart-grid)" />
              <XAxis type="number" tick={tick} axisLine={false} tickLine={false} />
              <YAxis
                type="category"
                dataKey="name"
                tick={tick}
                width={152}
                interval={0}
                tickFormatter={axisLabel}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip {...tooltipProps} cursor={{ fill: 'var(--surface-2)' }} formatter={(v) => [`${v} uds`, 'Stock']} />
              <Bar dataKey="stock" fill="var(--chart-1)" radius={[0, 4, 4, 0]} maxBarSize={22} {...animation} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Valor por categoría"
          summary={data.categories.map((d) => `${d.name}: ${formatMoney(d.value)}`).join('; ')}
        >
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data.categories} layout="vertical" margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid horizontal={false} stroke="var(--chart-grid)" />
              <XAxis
                type="number"
                tick={tick}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v: number) => formatMoney(v)}
              />
              <YAxis type="category" dataKey="name" tick={tick} width={104} axisLine={false} tickLine={false} />
              <Tooltip
                {...tooltipProps}
                cursor={{ fill: 'var(--surface-2)' }}
                formatter={(v) => [formatMoney(Number(v)), 'Valor']}
              />
              <Bar dataKey="value" fill="var(--chart-2)" radius={[0, 4, 4, 0]} maxBarSize={22} {...animation} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Distribución por categoría"
          summary={data.categories.map((d) => `${d.name}: ${d.count} productos`).join('; ')}
        >
          <div className="donut">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={data.categories}
                  dataKey="count"
                  nameKey="name"
                  innerRadius={56}
                  outerRadius={88}
                  paddingAngle={2}
                  stroke="var(--surface)"
                  {...animation}
                >
                  {data.categories.map((_, i) => (
                    <Cell key={i} fill={SERIES[i % SERIES.length]} />
                  ))}
                </Pie>
                <Tooltip {...tooltipProps} formatter={(v) => [`${v} productos`, '']} />
              </PieChart>
            </ResponsiveContainer>
            <ul className="legend">
              {data.categories.map((item, i) => (
                <li key={item.name}>
                  <span className="legend__swatch" style={{ background: SERIES[i % SERIES.length] }} aria-hidden="true" />
                  <span>{item.name}</span>
                  <strong className="mono">{item.count}</strong>
                </li>
              ))}
            </ul>
          </div>
        </ChartCard>

        <ChartCard
          title="Valor por producto"
          summary={`Productos ordenados de menor a mayor precio. Valor total por producto entre ${formatMoney(
            Math.min(...data.valueByProduct.map((d) => d.value))
          )} y ${formatMoney(Math.max(...data.valueByProduct.map((d) => d.value)))}.`}
        >
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={data.valueByProduct} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
              <XAxis dataKey="idx" tick={tick} axisLine={false} tickLine={false} />
              <YAxis
                tick={tick}
                axisLine={false}
                tickLine={false}
                width={56}
                tickFormatter={(v: number) => formatMoney(v)}
              />
              <Tooltip
                {...tooltipProps}
                labelFormatter={(v) => data.valueByProduct[Number(v) - 1]?.name ?? v}
                formatter={(v) => [formatMoney(Number(v)), 'Precio x stock']}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke="var(--chart-1)"
                strokeWidth={2}
                fill="var(--chart-1)"
                fillOpacity={0.12}
                {...animation}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </>
  )
}
