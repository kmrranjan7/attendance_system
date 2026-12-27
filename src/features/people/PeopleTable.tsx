import { BookOpen, GraduationCap, MoreHorizontal, ShieldCheck, Users } from 'lucide-react'
import { avatarColors, getInitials } from '../../data/demoData'
import type { Member } from '../../types/attendance'

type PeopleTableProps = {
  members: Member[]
}

export function PeopleTable({ members }: PeopleTableProps) {
  return (
    <div className="table-scroll">
      <table>
        <thead><tr><th>PERSON</th><th>ROLE</th><th>ACCESS</th><th>STATUS</th><th /></tr></thead>
        <tbody>
          {members.map((member, index) => (
            <tr key={member.id}>
              <td><div className="admin-cell"><span className={`avatar avatar-${avatarColors[index % avatarColors.length]}`}>{getInitials(member.name)}</span><span><strong>{member.name}</strong><small>{member.email}</small></span></div></td>
              <td><span className="role-tag">{member.role === 'Teacher' ? <BookOpen size={14} /> : member.role === 'Parent' ? <GraduationCap size={14} /> : <ShieldCheck size={14} />}{member.role}</span></td>
              <td><span className="access-scope"><ShieldCheck size={13} /> Institution only</span></td>
              <td><span className={`member-status ${member.status.toLowerCase()}`}><i />{member.status}</span></td>
              <td><button className="icon-button row-more" aria-label={`More options for ${member.name}`}><MoreHorizontal size={18} /></button></td>
            </tr>
          ))}
        </tbody>
      </table>
      {members.length === 0 && <div className="empty-state"><Users size={25} /><strong>No people found</strong><span>Invite a person or change your search.</span></div>}
    </div>
  )
}
