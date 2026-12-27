import { avatarColors } from '../../data/demoData'
import { attendanceRecords } from '../../data/demoData'

export function AttendanceTable() {
  return (
    <div className="table-scroll">
      <table>
        <thead><tr><th>STUDENT</th><th>CLASS</th><th>CHECK-IN</th><th>STATUS</th></tr></thead>
        <tbody>
          {attendanceRecords.map((record, index) => (
            <tr key={record.name}>
              <td><div className="admin-cell"><span className={`avatar avatar-${avatarColors[index % avatarColors.length]}`}>{record.initials}</span><span><strong>{record.name}</strong><small>Student ID · 20{24 + index}0{index + 2}</small></span></div></td>
              <td>{record.group}</td><td>{record.time}</td>
              <td><span className={`attendance-status ${record.status.toLowerCase()}`}><i />{record.status}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
