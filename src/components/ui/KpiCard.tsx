import type { LucideIcon } from 'lucide-react'

interface KpiCardProps {
  label: string
  value: string
  icon: LucideIcon
  /** Highlights the card when the figure needs attention */
  tone?: 'default' | 'warning'
}

export function KpiCard({ label, value, icon: Icon, tone = 'default' }: KpiCardProps) {
  return (
    <div className={tone === 'warning' ? 'card kpi kpi--warning' : 'card kpi'}>
      <div className="kpi__head">
        <span className="kpi__label">{label}</span>
        <Icon size={16} aria-hidden="true" />
      </div>
      <p className="kpi__value">{value}</p>
    </div>
  )
}
