import type { ReactNode } from 'react'
import { getInitials } from '../../data/demoData'

type ActivityItemProps = {
  name: string
  action: ReactNode
  place: string
  time: string
  color: string
}

export function ActivityItem({ name, action, place, time, color }: ActivityItemProps) {
  return (
    <div className="activity-item">
      <span className={`avatar avatar-${color}`}>{getInitials(name)}</span>
      <div className="activity-copy"><p><strong>{name}</strong> {action}</p><small>{place}</small></div>
      <time>{time}</time>
    </div>
  )
}
