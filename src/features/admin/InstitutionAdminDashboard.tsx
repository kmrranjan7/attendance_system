import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  CreditCard,
  FileText,
  GraduationCap,
  Megaphone,
  Users,
  UserPlus,
  WalletCards,
} from 'lucide-react'
import type { ReactNode } from 'react'
import type { Institution } from '../../types/attendance'
import './InstitutionAdminDashboard.css'

type Props = {
  institution: Institution
  onAttendance: () => void
  onNotify: (message: string) => void
}

const gradeDistribution = [
  { label: 'Primary (I - V)', share: 38.5, color: 'blue' },
  { label: 'Middle (VI - VIII)', share: 24.5, color: 'pink' },
  { label: 'Secondary (IX - X)', share: 20.2, color: 'orange' },
  { label: 'Senior Sec. (XI - XII)', share: 16.8, color: 'green' },
]

const feeTrend = [
  { month: 'Jun', amount: 12.4 },
  { month: 'Jul', amount: 14.8 },
  { month: 'Aug', amount: 16.2 },
  { month: 'Sep', amount: 18.9 },
  { month: 'Oct', amount: 21.5 },
  { month: 'Nov', amount: 24.9 },
]

const schedule = [
  { period: 'P1', time: '08:00 – 08:45', subject: 'Mathematics', group: 'Class VIII - A' },
  { period: 'P2', time: '08:45 – 09:30', subject: 'Science', group: 'Class VIII - B' },
  { period: 'P3', time: '09:45 – 10:30', subject: 'English', group: 'Class IX - A' },
  { period: 'P4', time: '10:30 – 11:15', subject: 'Social Science', group: 'Class VIII - A' },
]

const announcements = [
  { title: 'Winter Vacation Notice', detail: 'School will remain closed from 24 Dec to 2 Jan.', date: '30 Nov', color: 'orange' },
  { title: 'Annual Sports Day', detail: 'Sports Day will be held on 15 Dec 2026.', date: '28 Nov', color: 'purple' },
  { title: 'PTM Schedule', detail: 'Parent-Teacher Meeting on 20 Dec 2026.', date: '26 Nov', color: 'blue' },
]

const dateLabel = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: '2-digit',
  month: 'short',
  year: 'numeric',
}).format(new Date())

export function InstitutionAdminDashboard({ institution, onAttendance, onNotify }: Props) {
  const totalStudents = institution.students
  const teacherCount = institution.staff
  const staffMemberCount = Math.max(1, Math.round(teacherCount * 0.49))
  const classCount = Math.max(1, Math.round(totalStudents / 30))
  const branchCount = institution.branches?.length || 3
  const attendance = Math.min(100, Math.max(0, institution.attendance))
  const presentCount = Math.round(totalStudents * attendance / 100)
  const absentCount = Math.max(0, totalStudents - presentCount)
  const leaveCount = Math.round(totalStudents * 0.01)
  const feeAmount = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(totalStudents * 2002.8 / 100) * 100)
  const stats = [
    { title: 'Total Students', value: totalStudents.toLocaleString(), detail: '+3.8%', icon: <Users size={19} />, color: 'purple' },
    { title: 'Total Teachers', value: teacherCount.toLocaleString(), detail: '+2.4%', icon: <GraduationCap size={19} />, color: 'blue' },
    { title: 'Staff Members', value: staffMemberCount.toLocaleString(), detail: '+5.0%', icon: <UserPlus size={19} />, color: 'orange' },
    { title: 'Classes', value: classCount.toLocaleString(), detail: '—', icon: <BookOpen size={19} />, color: 'green' },
    { title: 'Branches', value: branchCount.toLocaleString(), detail: '—', icon: <CheckCircle2 size={19} />, color: 'pink' },
    { title: 'Fees Collected (YTD)', value: feeAmount, detail: '+18.6%', icon: <WalletCards size={19} />, color: 'violet' },
  ]

  const runQuickAction = (action: string) => onNotify(`${action} is a demo action for ${institution.name}.`)

  return (
    <section className="institution-admin-dashboard">
      <header className="admin-dashboard-heading">
        <div>
          <p className="admin-dashboard-eyebrow"><span>✦</span> Welcome Back, {institution.adminName}</p>
          <h1>Welcome Back, {institution.adminName}</h1>
          <p>Here's what's happening at {institution.name} today.</p>
        </div>
        <button type="button" className="admin-dashboard-date" onClick={() => onNotify('Date selection is available in the full calendar experience.')}>
          <CalendarDays size={15} /> {dateLabel}
        </button>
      </header>

      <section className="admin-kpi-grid" aria-label="Institution overview">
        {stats.map((stat) => (
          <article className={`admin-kpi-card kpi-${stat.color}`} key={stat.title}>
            <span className="admin-kpi-icon">{stat.icon}</span>
            <div className="admin-kpi-copy">
              <strong>{stat.value}</strong>
              <span>{stat.title}</span>
              <small className={stat.detail === '—' ? 'neutral' : ''}>{stat.detail !== '—' && <ArrowUpRight size={11} />}{stat.detail}</small>
            </div>
          </article>
        ))}
      </section>

      <section className="admin-dashboard-grid admin-dashboard-grid-top">
        <article className="admin-dashboard-card student-overview-card">
          <DashboardPanelHeading icon={<Users size={15} />} title="Student Overview">
            <button type="button" className="admin-period-button" onClick={() => onNotify('Academic year selector is a demo control.')}>This Academic Year <span>⌄</span></button>
          </DashboardPanelHeading>
          <div className="student-overview-content">
            <div className="student-donut" role="img" aria-label={`Student distribution for ${totalStudents.toLocaleString()} students`}>
              <div><strong>{totalStudents.toLocaleString()}</strong><span>Students</span></div>
            </div>
            <div className="student-grade-legend">
              {gradeDistribution.map((grade) => (
                <div key={grade.label}>
                  <i className={`grade-dot ${grade.color}`} />
                  <span>{grade.label}</span>
                  <strong>{Math.round(totalStudents * grade.share / 100).toLocaleString()}</strong>
                  <small>{grade.share}%</small>
                </div>
              ))}
            </div>
          </div>
        </article>

        <article className="admin-dashboard-card attendance-today-card">
          <DashboardPanelHeading icon={<CalendarDays size={15} />} title="Attendance Today">
            <button type="button" className="admin-text-link" onClick={onAttendance}>View Details <ArrowRight size={12} /></button>
          </DashboardPanelHeading>
          <div className="attendance-today-content">
            <div className="attendance-donut" style={{ background: `conic-gradient(#20bd73 0 ${attendance}%, #e8ebf3 ${attendance}% 100%)` }}>
              <div><strong>{attendance.toFixed(1)}%</strong><span>Overall</span></div>
            </div>
            <div className="attendance-today-legend">
              <div><i className="attendance-dot present" /><span>Present</span><strong>{presentCount.toLocaleString()}</strong></div>
              <div><i className="attendance-dot absent" /><span>Absent</span><strong>{absentCount.toLocaleString()}</strong></div>
              <div><i className="attendance-dot leave" /><span>On Leave</span><strong>{leaveCount.toLocaleString()}</strong></div>
            </div>
          </div>
        </article>

        <article className="admin-dashboard-card quick-actions-card">
          <DashboardPanelHeading icon={<CheckCircle2 size={15} />} title="Quick Actions" />
          <div className="admin-quick-actions">
            <QuickAction icon={<UserPlus size={17} />} label="Add Student" tone="purple" onClick={() => runQuickAction('Add student')} />
            <QuickAction icon={<ClipboardCheck size={17} />} label="Mark Attendance" tone="blue" onClick={onAttendance} />
            <QuickAction icon={<CreditCard size={17} />} label="Collect Fees" tone="green" onClick={() => runQuickAction('Collect fees')} />
            <QuickAction icon={<Megaphone size={17} />} label="Create Notice" tone="pink" onClick={() => runQuickAction('Create notice')} />
            <QuickAction icon={<BookOpen size={17} />} label="Assign Homework" tone="orange" onClick={() => runQuickAction('Assign homework')} />
            <QuickAction icon={<BarChart3 size={17} />} label="Generate Report" tone="cyan" onClick={() => runQuickAction('Generate report')} />
          </div>
        </article>
      </section>

      <section className="admin-dashboard-grid admin-dashboard-grid-middle">
        <article className="admin-dashboard-card fee-trend-card">
          <DashboardPanelHeading icon={<CreditCard size={15} />} title="Fee Collection Trend">
            <button type="button" className="admin-period-button" onClick={() => onNotify('Fee trend range is a demo control.')}>Last 6 Months <span>⌄</span></button>
          </DashboardPanelHeading>
          <div className="fee-chart">
            <div className="fee-axis-labels"><span>30L</span><span>24L</span><span>18L</span><span>12L</span><span>6L</span><span>0</span></div>
            <div className="fee-chart-body">
              <div className="fee-chart-grid"><i /><i /><i /><i /><i /></div>
              <div className="fee-bars">
                {feeTrend.map((item) => (
                  <div className="fee-bar-column" key={item.month}>
                    <strong>₹{item.amount}L</strong>
                    <span style={{ height: `${item.amount * 3.2}px` }} title={`${item.month}: ₹${item.amount} lakh`} />
                    <small>{item.month}</small>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </article>

        <article className="admin-dashboard-card schedule-card">
          <DashboardPanelHeading icon={<CalendarDays size={15} />} title="Today's Schedule">
            <button type="button" className="admin-text-link" onClick={() => runQuickAction('View full timetable')}>View Full Timetable <ArrowRight size={12} /></button>
          </DashboardPanelHeading>
          <div className="schedule-list">
            {schedule.map((item) => (
              <div className="schedule-row" key={item.period}>
                <strong>{item.period}</strong><span>{item.time}</span><b>{item.subject}</b><small>{item.group}</small>
              </div>
            ))}
          </div>
        </article>

        <article className="admin-dashboard-card announcements-card">
          <DashboardPanelHeading icon={<Megaphone size={15} />} title="Announcements">
            <button type="button" className="admin-text-link" onClick={() => runQuickAction('View announcements')}>View All <ArrowRight size={12} /></button>
          </DashboardPanelHeading>
          <div className="announcement-list">
            {announcements.map((announcement) => (
              <button type="button" className="announcement-row" key={announcement.title} onClick={() => runQuickAction(announcement.title)}>
                <span className={`announcement-icon ${announcement.color}`}><FileText size={16} /></span>
                <span className="announcement-copy"><strong>{announcement.title}</strong><small>{announcement.detail}</small></span>
                <time>{announcement.date}</time>
              </button>
            ))}
          </div>
        </article>
      </section>

      <section className="admin-dashboard-grid admin-dashboard-grid-bottom">
        <article className="admin-dashboard-card recent-activities-card">
          <DashboardPanelHeading icon={<Clock3 size={15} />} title="Recent Activities">
            <button type="button" className="admin-text-link" onClick={() => runQuickAction('View activity log')}>View All <ArrowRight size={12} /></button>
          </DashboardPanelHeading>
          <div className="activity-table-wrap">
            <table className="admin-activity-table">
              <thead><tr><th>TIME</th><th>ACTIVITY</th><th>PERFORMED BY</th></tr></thead>
              <tbody>
                <tr><td>10:24 AM</td><td><CheckCircle2 size={12} className="activity-good" /> New student admission - ARN-2026-1184</td><td><span className="activity-person"><Users size={12} /> Admin ({institution.adminName})</span></td></tr>
                <tr><td>10:10 AM</td><td><CheckCircle2 size={12} className="activity-good" /> Fee payment received - {feeAmount} (INV-7284)</td><td><span className="activity-person"><CreditCard size={12} /> Fee Manager</span></td></tr>
                <tr><td>09:55 AM</td><td><ClipboardCheck size={12} className="activity-blue" /> Attendance marked for Class VIII - B</td><td><span className="activity-person"><GraduationCap size={12} /> Teacher (Rohit Kumar)</span></td></tr>
              </tbody>
            </table>
          </div>
        </article>

        <article className="admin-dashboard-card subscription-card">
          <DashboardPanelHeading icon={<CreditCard size={15} />} title="System & Subscription" />
          <div className="subscription-plan-card">
            <span className="subscription-plan-icon"><GraduationCap size={19} /></span>
            <div><strong>{institution.plan ?? 'Professional'} Plan</strong><small>Valid till: {institution.renewalDate ?? '30 Nov 2027'}</small></div>
            <span className="subscription-active">Active</span>
            <button type="button" onClick={() => runQuickAction('Manage subscription')}>Manage Plan <ArrowRight size={12} /></button>
          </div>
        </article>
      </section>
    </section>
  )
}

function DashboardPanelHeading({ icon, title, children }: { icon: ReactNode; title: string; children?: ReactNode }) {
  return (
    <header className="admin-panel-heading">
      <h2>{icon}{title}</h2>
      {children}
    </header>
  )
}

function QuickAction({ icon, label, tone, onClick }: { icon: ReactNode; label: string; tone: string; onClick: () => void }) {
  return <button type="button" className={`admin-quick-action action-${tone}`} onClick={onClick}><span>{icon}</span><strong>{label}</strong></button>
}
