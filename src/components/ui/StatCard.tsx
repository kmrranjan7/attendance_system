import type { ReactNode } from 'react'

type StatCardProps = {
  label: string
  value: string
  detail: string
  icon: ReactNode
  trend: string
  positive?: boolean
}

export function StatCard({ label, value, detail, icon, trend, positive = false }: StatCardProps) {
  return (
    <div className="stat-card">
      <div className="stat-top"><span>{label}</span><span className="stat-icon">{icon}</span></div>
      <strong className="stat-value">{value}</strong>
      <div className="stat-bottom"><span>{detail}</span><span className={`trend ${positive ? 'trend-up' : 'trend-down'}`}>{positive ? '↗' : '↘'} {trend}</span></div>
    </div>
  )
}
