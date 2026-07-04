import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie,
  Tooltip,
  XAxis,
  YAxis,
  ResponsiveContainer,
} from 'recharts'
import type { InventorySummary, Product } from '../types'

interface InventoryStatsProps {
  summary: InventorySummary
  products: Product[]
}

const COLORS = ['#6366f1', '#22d3ee', '#f59e0b', '#10b981', '#f43f5e', '#a78bfa']

export function InventoryStats({ summary, products }: InventoryStatsProps) {
  // Datos para gráfico de barras: top 6 productos por stock
  const topByStock = [...products]
    .sort((a, b) => b.stock - a.stock)
    .slice(0, 6)
    .map((p) => ({ name: p.name.split(' ').slice(0, 2).join(' '), stock: p.stock }))

  // Datos para pie: distribución por categoría
  const categoryMap = products.reduce<Record<string, number>>((acc, p) => {
    acc[p.category] = (acc[p.category] ?? 0) + 1
    return acc
  }, {})
  const pieData = Object.entries(categoryMap).map(([name, value]) => ({ name, value }))

  // Datos para área: simula valor acumulado ordenado por precio
  const areaData = [...products]
    .sort((a, b) => a.price - b.price)
    .map((p, i) => ({
      name: p.name.split(' ')[0],
      value: Math.round(p.price * p.stock),
      idx: i + 1,
    }))

  return (
    <section className="inventory-stats-v2">

      {/* Tarjetas de resumen */}
      <div className="stats-cards">
        <article className="stat-card">
          <span className="stat-icon">📦</span>
          <div>
            <strong className="stat-value">{summary.totalCount.toLocaleString()}</strong>
            <p className="stat-label">Unidades en stock</p>
          </div>
        </article>
        <article className="stat-card">
          <span className="stat-icon">💰</span>
          <div>
            <strong className="stat-value">${summary.totalValue.toLocaleString('es-CO', { maximumFractionDigits: 0 })}</strong>
            <p className="stat-label">Valor total del inventario</p>
          </div>
        </article>
        <article className={`stat-card ${summary.lowStockCount > 0 ? 'stat-card--alert' : ''}`}>
          <span className="stat-icon">⚠️</span>
          <div>
            <strong className="stat-value">{summary.lowStockCount}</strong>
            <p className="stat-label">Productos con stock bajo</p>
          </div>
        </article>
      </div>

      {/* Gráficos */}
      <div className="stats-charts">

        {/* Barras: top productos por stock */}
        <article className="chart-card">
          <h3 className="chart-title">Top productos por stock</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={topByStock} margin={{ top: 8, right: 8, left: -16, bottom: 40 }}>
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: '#94a3b8' }}
                angle={-30}
                textAnchor="end"
                interval={0}
              />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <Tooltip
                contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 8, fontSize: 12 }}
                labelStyle={{ color: '#e2e8f0' }}
                itemStyle={{ color: '#6366f1' }}
              />
              <Bar dataKey="stock" radius={[6, 6, 0, 0]}>
                {topByStock.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </article>

        {/* Pie: distribución por categoría */}
        <article className="chart-card">
          <h3 className="chart-title">Distribución por categoría</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={3}
                dataKey="value"
              >
                {pieData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 8, fontSize: 12 }}
                itemStyle={{ color: '#e2e8f0' }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="pie-legend">
            {pieData.map((item, i) => (
              <div key={item.name} className="legend-item">
                <span className="legend-dot" style={{ background: COLORS[i % COLORS.length] }} />
                <span>{item.name}</span>
                <strong>{item.value}</strong>
              </div>
            ))}
          </div>
        </article>

        {/* Área: valor por producto */}
        <article className="chart-card chart-card--wide">
          <h3 className="chart-title">Valor en inventario por producto (precio * stock)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={areaData} margin={{ top: 8, right: 8, left: -16, bottom: 8 }}>
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="idx" tick={{ fontSize: 10, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
              <Tooltip
                contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 8, fontSize: 12 }}
                labelFormatter={(v:any) => areaData[Number(v) - 1]?.name ?? v}
                formatter={(v: any) => [`$${v.toLocaleString()}`, 'Valor']}
                itemStyle={{ color: '#6366f1' }}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#6366f1"
                strokeWidth={2}
                fill="url(#areaGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </article>

      </div>
    </section>
  )
}