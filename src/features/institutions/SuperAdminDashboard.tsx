import { getInitials } from '../../data/demoData'
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Bell,
  BookOpen,
  Building2,
  Check,
  CircleHelp,
  CreditCard,
  GraduationCap,
  Headphones,
  Landmark,
  Layers3,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react'
import type { ReactNode } from 'react'
import type { Institution, InstitutionOnboardingDraft, Page } from '../../types/attendance'
import { InstitutionOnboarding } from './InstitutionOnboarding'
import { AllInstitutionsPage } from './AllInstitutionsPage'
import './SuperAdminDashboard.css'

type SuperAdminDashboardProps = {
  userName: string
  institutions: Institution[]
  page: Page
  institutionDraft?: InstitutionOnboardingDraft
  search: string
  onSearch: (value: string) => void
  onCreateInstitution: () => void
  onSaveDraft: (draft: InstitutionOnboardingDraft) => void
  onCompleteOnboarding: (draft: InstitutionOnboardingDraft) => void
  onCancelOnboarding: () => void
  onOpenAdmin: (institutionId: string) => void
  onViewAll: (showAll: boolean) => void
  onNotify: (message: string) => void
  onSignOut: () => void
}

const revenueValues = [62, 70, 76, 72, 81, 78, 84, 89, 92, 96, 101, 109]
const planNames = ['Professional', 'Enterprise', 'Starter'] as const

export function SuperAdminDashboard({
  userName,
  institutions,
  page,
  institutionDraft,
  search,
  onSearch,
  onCreateInstitution,
  onSaveDraft,
  onCompleteOnboarding,
  onCancelOnboarding,
  onOpenAdmin,
  onViewAll,
  onNotify,
  onSignOut,
}: SuperAdminDashboardProps) {
  const students = institutions.reduce((total, institution) => total + institution.students, 0)
  const filteredInstitutions = institutions.filter((institution) =>
    `${institution.name} ${institution.type} ${institution.city}`.toLowerCase().includes(search.toLowerCase()),
  )

  return (
    <div className="super-admin-layout">
      <aside className="platform-sidebar">
        <a className="platform-brand" href="#" onClick={(event) => event.preventDefault()}>
          <span className="platform-brand-icon"><GraduationCap size={21} /></span>
          <span><strong>EduManage ERP</strong><small>Education SaaS Platform</small></span>
        </a>
        <div className="platform-role"><span>👑</span> Super Admin <ChevronRightIcon /></div>
        <nav className="platform-nav" aria-label="Super Admin navigation">
          <button className={`platform-nav-item ${page === 'overview' ? 'active' : ''}`} onClick={() => onViewAll(false)}><LayoutIcon /> Dashboard</button>
          <button className={`platform-nav-item ${page === 'institutions' || page === 'create-institution' ? 'active' : ''}`} onClick={() => onViewAll(true)}><Building2 size={16} /> Institutions <ChevronRightIcon /></button>
          <button className="platform-nav-sub" onClick={() => onViewAll(true)}><span className="nav-sub-dot" /> All Institutions</button>
          <button className="platform-nav-sub" onClick={onCreateInstitution}><span className="nav-sub-dot" /> Create Institution</button>
          <button className="platform-nav-sub" onClick={() => onNotify('There are 8 sample approval requests in this demo.')}><span className="nav-sub-dot" /> Pending Approvals <b className="nav-alert">8</b></button>
          <button className="platform-nav-item" onClick={() => onNotify('Subscription plans are shown in the dashboard preview.')}><Layers3 size={16} /> Subscription & Plans <ChevronRightIcon /></button>
          <button className="platform-nav-item" onClick={() => onNotify('Billing and revenue tools are part of the demo preview.')}><CreditCard size={16} /> Billing & Revenue <ChevronRightIcon /></button>
          <button className="platform-nav-item" onClick={() => onNotify('User access is managed inside each institution workspace.')}><Users size={16} /> Users & Access <ChevronRightIcon /></button>
          <button className="platform-nav-item" onClick={() => onNotify('Feature management is part of the demo preview.')}><Sparkles size={16} /> Feature Management <ChevronRightIcon /></button>
          <button className="platform-nav-item" onClick={() => onNotify('Domain and branding settings are part of the demo preview.')}><Landmark size={16} /> Domain & Branding <ChevronRightIcon /></button>
          <button className="platform-nav-item" onClick={() => onNotify('There are 12 sample support tickets in this demo.')}><Headphones size={16} /> Support Tickets <b className="nav-alert">12</b></button>
          <button className="platform-nav-item" onClick={() => onNotify('Platform monitoring details are shown in the dashboard preview.')}><Activity size={16} /> System Monitoring</button>
          <button className="platform-nav-item" onClick={() => onNotify('Audit logs are part of the demo preview.')}><ShieldCheck size={16} /> Audit Logs</button>
          <button className="platform-nav-item" onClick={() => onNotify('Settings are part of the demo preview.')}><SettingsIcon /> Settings</button>
        </nav>
        <div className="platform-sidebar-bottom">
          <div className="platform-growth-card"><span className="growth-rocket">🚀</span><strong>Grow Your Platform</strong><p>Onboard more institutions and increase your revenue.</p><button onClick={onCreateInstitution}>+ Create Institution</button></div>
          <button className="platform-profile" title="Sign out" aria-label="Sign out" onClick={onSignOut}><span className="platform-user-avatar">{getInitials(userName)}</span><span><strong>{userName}</strong><small>Super Admin</small></span><ChevronRightIcon /></button>
        </div>
      </aside>

      <main className="platform-main">
        <header className="platform-topbar">
          <label className="platform-search"><Search size={16} /><input aria-label="Search institutions" placeholder="Search institutions, students, or invoices..." value={search} onChange={(event) => onSearch(event.target.value)} /><kbd>⌘ K</kbd></label>
          <div className="platform-top-actions">
            <button aria-label="Notifications" onClick={() => onNotify('You have 8 pending institution approvals.')}><Bell size={17} /><i /></button>
            <button aria-label="Help" onClick={() => onNotify('Help center is part of the demo experience.')}><CircleHelp size={17} /></button>
            <button className="platform-user-menu" title="Sign out" aria-label="Sign out" onClick={onSignOut}><span className="platform-user-avatar">{getInitials(userName)}</span><strong>{userName}</strong><ChevronRightIcon /></button>
          </div>
        </header>

        <div className="platform-content">
          {page === 'overview' ? (
            <>
              <section className="platform-hero">
                <div className="hero-copy"><span className="hero-label">PLATFORM CONTROL CENTER</span><h1>Welcome Back, {userName.split(' ')[0]}! <span>👋</span></h1><p>Manage your institutions, subscriptions, and growth.</p></div>
                <div className="hero-illustration" aria-hidden="true"><div className="hero-book book-back" /><div className="hero-book book-front" /><div className="hero-laptop"><div><GraduationCap size={20} /><strong>EduManage ERP</strong></div></div><div className="hero-cap"><GraduationCap size={26} /></div></div>
                <div className="hero-points"><span><Check size={12} /> Multi-School Platform</span><span><Check size={12} /> Secure &amp; Scalable</span><span><Check size={12} /> Real-time Analytics</span><span><Check size={12} /> School · College · Coaching</span></div>
                <div className="hero-orb orb-one" /><div className="hero-orb orb-two" />
              </section>

              <section className="platform-kpis">
                <MetricCard label="Total Institutions" value={institutions.length.toLocaleString()} change="+12.8%" caption="+2 this month" kind="institutions" icon={<Building2 size={19} />} />
                <MetricCard label="Total Students" value={students.toLocaleString()} change="+18.4%" caption="Across all institutions" kind="students" icon={<Users size={19} />} />
                <MetricCard label="Active Subscriptions" value={institutions.length.toLocaleString()} change="+14.1%" caption="100% activation rate" kind="subscriptions" icon={<Layers3 size={19} />} />
                <MetricCard label="Monthly Revenue" value="₹28,46,500" change="+22.3%" caption="MRR (Monthly Recurring Revenue)" kind="revenue" icon={<Wallet size={19} />} />
              </section>

              <section className="analytics-grid">
                <RevenueOverview />
                <InstitutionTypeChart institutions={institutions} />
                <SubscriptionPlans institutions={institutions} />
              </section>

              <section className="platform-bottom-grid">
                <RecentInstitutions institutions={filteredInstitutions.slice(0, 4)} onOpenAdmin={onOpenAdmin} onViewAll={() => onViewAll(true)} />
                <PlatformHealth />
              </section>
            </>
          ) : page === 'create-institution' ? (
            <InstitutionOnboarding
              institutionNumber={institutions.length + 1}
              initialDraft={institutionDraft}
              onSaveDraft={onSaveDraft}
              onComplete={onCompleteOnboarding}
              onCancel={onCancelOnboarding}
            />
          ) : (
            <AllInstitutionsPage
              institutions={institutions}
              search={search}
              onSearch={onSearch}
              onCreateInstitution={onCreateInstitution}
              onOpenAdmin={onOpenAdmin}
              onNotify={onNotify}
            />
          )}
          <footer className="platform-footer"><span>© 2026 EduManage ERP</span><span>Platform administration · Demo environment</span></footer>
        </div>
      </main>
    </div>
  )
}

function MetricCard({ label, value, change, caption, kind, icon }: { label: string; value: string; change: string; caption: string; kind: string; icon: ReactNode }) {
  return <article className="platform-metric"><span className={`metric-icon ${kind}`}>{icon}</span><div className="metric-info"><span>{label}</span><div><strong>{value}</strong><b><ArrowUpRight size={12} /> {change}</b></div><small>{caption}</small></div></article>
}

function RevenueOverview() {
  const points = revenueValues.map((value, index) => `${26 + index * 43},${156 - (value - 60) * 1.47}`).join(' ')
  const areaPath = `M ${points.replaceAll(' ', ' L ')} L 499,162 L 26,162 Z`
  return (
    <article className="platform-card revenue-card">
      <div className="platform-card-heading"><div><h2><span className="card-title-icon revenue-title-icon"><Activity size={15} /></span>Revenue Overview</h2><p>Subscription revenue (Last 12 Months)</p></div><span className="period-select">Last 12 Months <ChevronRightIcon /></span></div>
      <div className="revenue-chart">
        <div className="chart-y-labels"><span>₹30L</span><span>₹20L</span><span>₹10L</span><span>₹0</span></div>
        <div className="chart-plot">
          <div className="chart-grid-lines"><i /><i /><i /><i /></div>
          <svg viewBox="0 0 520 170" preserveAspectRatio="none" role="img" aria-label="Revenue trend chart over the past twelve months">
            <defs><linearGradient id="revenueFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#8b55f5" stopOpacity=".31" /><stop offset="100%" stopColor="#8b55f5" stopOpacity=".015" /></linearGradient></defs>
            <path d={areaPath} fill="url(#revenueFill)" />
            <polyline points={points} fill="none" stroke="#8149f6" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            {points.split(' ').map((point, index) => { const [cx, cy] = point.split(','); return <circle key={index} cx={cx} cy={cy} r={index === revenueValues.length - 1 ? 4 : 2.3} fill="#fff" stroke="#8149f6" strokeWidth="2" /> })}
          </svg>
          <div className="chart-x-labels">{['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((month) => <span key={month}>{month}</span>)}</div>
          <div className="chart-tooltip"><small>Dec 2026</small><strong>₹28,46,500</strong></div>
        </div>
      </div>
    </article>
  )
}

function InstitutionTypeChart({ institutions }: { institutions: Institution[] }) {
  const schools = institutions.filter((institution) => institution.type === 'School').length
  const colleges = institutions.filter((institution) => institution.type === 'College').length
  const coaching = institutions.filter((institution) => institution.type === 'Coaching Centre').length
  const other = institutions.length - schools - colleges - coaching
  const schoolPercent = institutions.length ? (schools / institutions.length) * 100 : 0
  const collegeEnd = institutions.length ? ((schools + colleges) / institutions.length) * 100 : 0
  const coachingEnd = institutions.length ? ((schools + colleges + coaching) / institutions.length) * 100 : 0
  const donutBackground = institutions.length
    ? `conic-gradient(#267cf2 0 ${schoolPercent}%, #8a48e9 ${schoolPercent}% ${collegeEnd}%, #f5a21c ${collegeEnd}% ${coachingEnd}%, #20b981 ${coachingEnd}% 100%)`
    : 'conic-gradient(#e9ecf4 0 100%)'
  const share = (count: number) => institutions.length ? Math.round((count / institutions.length) * 100) : 0
  return (
    <article className="platform-card type-card">
      <div className="platform-card-heading"><div><h2><span className="card-title-icon type-title-icon"><Layers3 size={15} /></span>Institutions by Type</h2><p>Platform distribution</p></div></div>
      <div className="type-chart-content">
        <div className="donut-chart" style={{ background: donutBackground }}><div><strong>{institutions.length}</strong><span>Institutions</span></div></div>
        <div className="type-legend">
          <span><i className="legend-school" /> Schools <strong>{schools}</strong><small>{share(schools)}%</small></span>
          <span><i className="legend-college" /> Colleges <strong>{colleges}</strong><small>{share(colleges)}%</small></span>
          <span><i className="legend-coaching" /> Coaching <strong>{coaching}</strong><small>{share(coaching)}%</small></span>
          <span><i className="legend-other" /> Others <strong>{other}</strong><small>{share(other)}%</small></span>
        </div>
      </div>
    </article>
  )
}

function SubscriptionPlans({ institutions }: { institutions: Institution[] }) {
  const planData = [
    { name: 'Enterprise', color: 'violet', icon: <CrownIcon /> },
    { name: 'Professional', color: 'blue', icon: <DiamondIcon /> },
    { name: 'Starter', color: 'green', icon: <LeafIcon /> },
  ].map((plan) => {
    const count = institutions.filter((institution, index) => (institution.plan ?? planNames[index % planNames.length]) === plan.name).length
    return { ...plan, count, percent: institutions.length ? (count / institutions.length) * 100 : 0 }
  })

  return (
    <article className="platform-card plans-card">
      <div className="platform-card-heading"><div><h2><span className="card-title-icon plans-title-icon"><Layers3 size={15} /></span>Subscription Plans</h2><p>Active institutions by plan</p></div></div>
      <div className="plans-list">{planData.map((plan) => <div className="plan-row" key={plan.name}><span className={`plan-mark ${plan.color}`}>{plan.icon}</span><span className="plan-detail"><strong>{plan.name}</strong><small>{plan.count} institutions</small></span><span className="plan-meter"><i className={plan.color} style={{ width: `${plan.percent}%` }} /></span><b>{plan.percent.toFixed(1)}%</b></div>)}</div>
    </article>
  )
}

function RecentInstitutions({ institutions, onOpenAdmin, onViewAll }: { institutions: Institution[]; onOpenAdmin: (id: string) => void; onViewAll?: () => void }) {
  return (
    <article className="platform-card recent-card">
      <div className="platform-card-heading"><div><h2><span className="card-title-icon recent-title-icon"><Building2 size={15} /></span>{onViewAll ? 'Recent Institutions' : 'Institutions'}</h2><p>{onViewAll ? 'Recently onboarded institutions' : 'Admin login for each school and college'}</p></div>{onViewAll && <button className="view-all-link" onClick={onViewAll}>View All <ArrowRight size={12} /></button>}</div>
      <div className="recent-table-wrap"><table className="recent-table"><thead><tr><th>INSTITUTION NAME</th><th>TYPE</th><th>PLAN</th><th>STUDENTS</th><th>STATUS</th><th>CREATED ON</th><th /></tr></thead><tbody>
        {institutions.map((institution, index) => { const plan = institution.plan ?? planNames[index % planNames.length]; return <tr key={institution.id}><td><button className="recent-school-name" onClick={() => onOpenAdmin(institution.id)}><span className={`school-crest crest-${index % 4}`}><Building2 size={14} /></span><span><strong>{institution.name}</strong><small>{institution.city}</small></span></button></td><td><span className={`type-pill ${institution.type.toLowerCase()}`}>{institution.type}</span></td><td><span className={`plan-pill ${plan.toLowerCase()}`}>{plan}</span></td><td>{institution.students.toLocaleString()}</td><td><span className="platform-active"><i /> {institution.status ?? 'Active'}</span></td><td>{institution.createdAt ? new Date(institution.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : ['27 Dec 2026', '21 Dec 2026', '20 Dec 2026', '18 Dec 2026'][index % 4]}</td><td><button className="row-menu" aria-label={`Open ${institution.name} admin login`} onClick={() => onOpenAdmin(institution.id)}>···</button></td></tr> })}
      </tbody></table>{institutions.length === 0 && <div className="empty-state"><Building2 size={25} /><strong>No institutions found</strong><span>Try a different search or create an institution.</span></div>}</div>
    </article>
  )
}

function PlatformHealth() {
  return (
    <article className="platform-card health-card">
      <div className="platform-card-heading"><div><h2><span className="card-title-icon health-title-icon"><Activity size={15} /></span>Platform Health</h2><p>Live system status and performance</p></div></div>
      <div className="health-list">
        <HealthRow icon={<ShieldCheck size={14} />} label="System Uptime" value="99.97%" meter={99} />
        <HealthRow icon={<Activity size={14} />} label="API Response Time" value="142 ms" meter={80} />
        <HealthRow icon={<Building2 size={14} />} label="Database Load" value="36%" meter={36} />
        <HealthRow icon={<CreditCard size={14} />} label="Storage Used" value="1.24 TB / 5.00 TB" meter={25} />
        <HealthRow icon={<Users size={14} />} label="Active Users (Now)" value="1,486" />
      </div>
    </article>
  )
}

function HealthRow({ icon, label, value, meter }: { icon: ReactNode; label: string; value: string; meter?: number }) {
  return <div className="health-row"><span className="health-icon">{icon}</span><span className="health-label">{label}</span>{meter !== undefined && <span className="health-meter"><i style={{ width: `${meter}%` }} /></span>}<strong className={label === 'System Uptime' ? 'health-good' : ''}>{value}</strong></div>
}

function LayoutIcon() { return <BookOpen size={16} /> }
function SettingsIcon() { return <Settings size={16} /> }
function ChevronRightIcon() { return <ArrowRight size={13} className="sidebar-chevron" /> }
function CrownIcon() { return <span aria-hidden="true">♛</span> }
function DiamondIcon() { return <span aria-hidden="true">◇</span> }
function LeafIcon() { return <span aria-hidden="true">✦</span> }
