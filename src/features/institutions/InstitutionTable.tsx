import { ArrowRight, Building2 } from 'lucide-react'
import { avatarColors, getInitials } from '../../data/demoData'
import type { Institution } from '../../types/attendance'

type InstitutionTableProps = {
  institutions: Institution[]
  onOpen: (id: string) => void
}

export function InstitutionTable({ institutions, onOpen }: InstitutionTableProps) {
  return (
    <div className="table-scroll">
      <table>
        <thead><tr><th>INSTITUTION</th><th>ADMINISTRATOR</th><th>STUDENTS</th><th>ATTENDANCE</th><th>STATUS</th><th /></tr></thead>
        <tbody>
          {institutions.map((institution, index) => (
            <tr key={institution.id}>
              <td><div className="institution-name"><span className={`institution-icon ${avatarColors[index % avatarColors.length]}`}><Building2 size={17} /></span><span><strong>{institution.name}</strong><small>{institution.type} · {institution.city}</small></span></div></td>
              <td><div className="admin-cell"><span className={`avatar avatar-${avatarColors[index % avatarColors.length]}`}>{getInitials(institution.adminName)}</span><span><strong>{institution.adminName}</strong><small>{institution.adminEmail}</small></span></div></td>
              <td className="number-cell">{institution.students.toLocaleString()}</td>
              <td><div className="attendance-cell"><strong>{institution.attendance}%</strong><span className="mini-track"><i style={{ width: `${institution.attendance}%` }} /></span></div></td>
              <td><span className="status-badge"><i /> Active</span></td>
              <td><button className="open-workspace" onClick={() => onOpen(institution.id)}>Admin login <ArrowRight size={14} /></button></td>
            </tr>
          ))}
        </tbody>
      </table>
      {institutions.length === 0 && <div className="empty-state"><Building2 size={25} /><strong>No institutions found</strong><span>Try another search or create a new institution.</span></div>}
    </div>
  )
}
