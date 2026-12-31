import { useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  Bell,
  BookOpen,
  Bus,
  Building2,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Library,
  LogOut,
  Mail,
  Package,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  UserPlus,
  Users,
  WalletCards,
  type LucideIcon,
} from 'lucide-react'
import { AttendanceTable } from './features/attendance/AttendanceTable'
import { PeopleTable } from './features/people/PeopleTable'
import { LoginPage } from './features/auth/LoginPage'
import * as auth from './features/auth/session'
import { InstitutionAdminDashboard } from './features/admin/InstitutionAdminDashboard'
import { SuperAdminDashboard } from './features/institutions/SuperAdminDashboard'
import { initialInstitutions, initialMembers, getInitials } from './data/demoData'
import { Modal } from './components/ui/Modal'
import { Toast } from './components/ui/Toast'
import type { Institution, InstitutionOnboardingDraft, MemberRole, Page } from './types/attendance'
import './App.css'

const institutionNavigation: { label: string; icon: LucideIcon; page?: Page }[] = [
  { label: 'Dashboard', icon: LayoutDashboard, page: 'overview' },
  { label: 'Students', icon: GraduationCap },
  { label: 'Admissions', icon: UserPlus },
  { label: 'Academics', icon: BookOpen },
  { label: 'Attendance', icon: CalendarDays, page: 'attendance' },
  { label: 'Examinations', icon: FileText },
  { label: 'Fees & Payments', icon: WalletCards },
  { label: 'Teachers & Staff', icon: Users, page: 'people' },
  { label: 'Communication', icon: Mail },
  { label: 'Transport', icon: Bus },
  { label: 'Library', icon: Library },
  { label: 'Inventory', icon: Package },
  { label: 'Reports & Analytics', icon: BarChart3 },
  { label: 'Settings', icon: Settings },
]

function App() {
  const [user, setUser] = useState<auth.Profile | null>(null)
  const [checking, setChecking] = useState(() => !!auth.savedSession())
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [action, setAction] = useState<'login' | 'logout' | null>(null)
  const busy = action !== null

  useEffect(() => {
    if (!checking || busy) return
    let active = true
    auth.loadProfile().then(profile => {
      if (active) setUser(profile)
    }).catch(reason => {
      if (active) {
        auth.clearSession()
        setError(message(reason))
      }
    }).finally(() => {
      if (active) setChecking(false)
    })
    return () => { active = false }
  }, [checking, busy])

  useEffect(() => {
    if (!user || busy) return
    const pair = auth.savedSession()
    if (!pair) return
    let active = true
    const timer = window.setTimeout(() => {
      auth.renewSession().then(profile => {
        if (active) setUser(profile)
      }).catch(reason => {
        if (active) {
          auth.clearSession()
          setUser(null)
          setError(message(reason))
        }
      })
    }, auth.refreshDelay(pair))
    return () => { active = false; window.clearTimeout(timer) }
  }, [user, busy])

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setAction('login')
    setError('')
    try {
      setUser(await auth.login(email, password))
      setEmail('')
    } catch (reason) {
      auth.clearSession()
      setError(message(reason))
    } finally {
      setPassword('')
      setAction(null)
    }
  }

  async function signOut() {
    if (busy) return
    setAction('logout')
    setUser(null)
    try {
      await auth.logout()
    } catch (reason) {
      if (!(reason instanceof auth.AuthError)) setError('Signed out locally. Could not confirm logout with the server.')
    } finally {
      setAction(null)
    }
  }

  if (action === 'logout') return <p role="status">Signing out…</p>
  if (checking) return <p role="status">Checking your session…</p>
  if (!user) return <LoginPage busy={busy} email={email} password={password} error={error}
    onEmailChange={setEmail} onPasswordChange={setPassword} onSubmit={signIn} />
  return <Workspace userName={user.full_name} signOut={signOut} />
}

function message(reason: unknown) {
  return reason instanceof auth.AuthError ? reason.message : 'Unable to reach the sign-in service. Please try again.'
}

function Workspace({ userName, signOut }: { userName: string; signOut: () => void }) {
  const [institutions, setInstitutions] = useState(initialInstitutions)
  const [members, setMembers] = useState(initialMembers)
  const [activeInstitutionId] = useState<string | null>(null)
  const [page, setPage] = useState<Page>('overview')
  const [showMemberForm, setShowMemberForm] = useState(false)
  const [institutionDraft, setInstitutionDraft] = useState<InstitutionOnboardingDraft>()
  const [search, setSearch] = useState('')
  const [notice, setNotice] = useState('')
  const activeInstitution = institutions.find((institution) => institution.id === activeInstitutionId)
  const institutionMembers = useMemo(
    () => members.filter((member) => member.institutionId === activeInstitutionId),
    [members, activeInstitutionId],
  )
  const filteredMembers = institutionMembers.filter((member) =>
    `${member.name} ${member.email} ${member.role}`.toLowerCase().includes(search.toLowerCase()),
  )

  const showNotice = (message: string) => {
    setNotice(message)
    window.setTimeout(() => setNotice(''), 3500)
  }

  const openAdmin = () => showNotice('Institution sign-in is not available yet.')

  const createInstitution = (draft: InstitutionOnboardingDraft) => {
    const id = `institution-${Date.now()}`
    const createdAt = new Date()
    const renewalAt = new Date(createdAt)
    renewalAt.setMonth(renewalAt.getMonth() + (draft.billingCycle === 'Yearly' ? 12 : 1))

    const institution: Institution = {
      id,
      name: draft.name,
      type: draft.type,
      city: `${draft.city}, ${draft.state}`,
      adminName: draft.adminName,
      adminEmail: draft.adminEmail,
      students: 0,
      staff: 1,
      attendance: 0,
      status: 'Active',
      createdAt: createdAt.toISOString(),
      renewalDate: renewalAt.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      code: draft.code,
      registrationNumber: draft.registrationNumber,
      affiliation: draft.affiliation,
      establishedYear: draft.establishedYear,
      officialEmail: draft.officialEmail,
      mobile: draft.mobile,
      website: draft.website,
      description: draft.description,
      logoName: draft.logoName,
      addressLine1: draft.addressLine1,
      addressLine2: draft.addressLine2,
      district: draft.district,
      state: draft.state,
      postalCode: draft.postalCode,
      country: draft.country,
      timeZone: draft.timeZone,
      latitude: draft.latitude,
      longitude: draft.longitude,
      branches: draft.branches,
      adminDesignation: draft.adminDesignation,
      adminUsername: draft.adminUsername,
      adminRole: draft.adminRole,
      plan: draft.plan,
      primaryColor: draft.primaryColor,
      subdomain: draft.subdomain,
      customDomain: draft.useCustomDomain ? draft.customDomain : '',
    }

    setInstitutions((current) => [institution, ...current])
    setMembers((current) => [
      { id: `member-${Date.now()}`, institutionId: id, name: draft.adminName, email: draft.adminEmail, role: 'Admin', status: 'Active' },
      ...current,
    ])
    setInstitutionDraft(undefined)
    setSearch('')
    setPage('institutions')
    showNotice(`${draft.name} has been created.`)
  }

  const addMember = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!activeInstitutionId) return
    const formData = new FormData(event.currentTarget)
    const name = String(formData.get('name') ?? '').trim()
    const email = String(formData.get('email') ?? '').trim()
    const role = String(formData.get('role') ?? 'Teacher') as MemberRole

    setMembers((current) => [
      { id: `member-${Date.now()}`, institutionId: activeInstitutionId, name, email, role, status: 'Invited' },
      ...current,
    ])
    setInstitutions((current) =>
      current.map((institution) =>
        institution.id === activeInstitutionId ? { ...institution, staff: institution.staff + 1 } : institution,
      ),
    )
    setShowMemberForm(false)
    showNotice(`${name} has been invited as ${role.toLowerCase()}.`)
  }

  if (!activeInstitutionId) {
    return (
      <>
        <SuperAdminDashboard
          userName={userName}
          institutions={institutions}
          page={page}
          institutionDraft={institutionDraft}
          search={search}
          onSearch={setSearch}
          onCreateInstitution={() => setPage('create-institution')}
          onSaveDraft={(draft) => {
            setInstitutionDraft(draft)
            showNotice('Institution draft saved for this session.')
          }}
          onCompleteOnboarding={createInstitution}
          onCancelOnboarding={() => setPage('overview')}
          onOpenAdmin={openAdmin}
          onViewAll={(showAll) => setPage(showAll ? 'institutions' : 'overview')}
          onNotify={showNotice}
          onSignOut={signOut}
        />
        {notice && <Toast message={notice} onClose={() => setNotice('')} />}
      </>
    )
  }

  if (!activeInstitution) return null

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={(event) => event.preventDefault()}>
          <span className="brand-mark"><GraduationCap size={21} strokeWidth={2.2} /></span><span className="brand-copy"><strong>EduManage ERP</strong><small>Institute Portal</small></span>
        </a>
        <button className="school-switcher" onClick={signOut}>
          <span className="school-icon"><Building2 size={17} /></span><span className="school-copy"><strong>{activeInstitution.name}</strong><small>{activeInstitution.type} workspace</small></span><ChevronDown size={16} />
        </button>
        <nav className="institution-sidebar-nav" aria-label="Institution administration">
          {institutionNavigation.map(({ label, icon: Icon, page: targetPage }) => (
            <button
              className={`side-link ${page === targetPage ? 'selected' : ''}`}
              aria-label={label}
              key={label}
              onClick={() => targetPage ? setPage(targetPage) : showNotice(`${label} is a demo section.`)}
            >
              <Icon size={16} />
              <span>{label}</span>
              {targetPage === 'people' ? <span className="nav-count">{institutionMembers.length}</span> : <ChevronRight className="side-link-chevron" size={13} />}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <button type="button" className="admin-plan-card" onClick={() => showNotice('Subscription management is a demo section.')}>
            <span><GraduationCap size={17} /></span>
            <span><strong>{activeInstitution.plan ?? 'Professional'} Plan</strong><small>Valid till {activeInstitution.renewalDate ?? '30 Nov 2027'}</small></span>
          </button>
          <button className="profile" onClick={signOut}>
            <span className="avatar avatar-blue">{getInitials(activeInstitution.adminName)}</span>
            <span className="profile-copy"><strong>{activeInstitution.adminName}</strong><small>Institution Admin</small></span><LogOut size={15} className="profile-more" />
          </button>
        </div>
      </aside>

      <main className="main-panel">
        <Topbar
          userName={activeInstitution.adminName}
          search={search}
          onSearch={setSearch}
          onCreate={() => setShowMemberForm(true)}
          onNotify={showNotice}
          onSignOut={signOut}
        />
        <div className="page-content">
          {page === 'overview' ? (
            <InstitutionAdminDashboard
              institution={activeInstitution}
              onAttendance={() => setPage('attendance')}
              onNotify={showNotice}
            />
          ) : (
            <>
              <div className="welcome-row">
                <div><p className="eyebrow">{activeInstitution.type.toUpperCase()} ADMINISTRATION</p><h1>{page === 'people' ? 'People & access' : 'Attendance'}<span className="heading-period">.</span></h1><p className="page-subtitle">{page === 'people' ? 'Manage who can access your institution.' : 'A quick look at today’s attendance.'}</p></div>
                {page === 'people' && <button className="button button-primary" onClick={() => setShowMemberForm(true)}><Plus size={17} /> Add a person</button>}
              </div>

              {page === 'people' && (
                <section className="content-card institution-card people-card">
                  <div className="card-heading"><div><h2>People <span className="muted-count">{institutionMembers.length}</span></h2><p>Only members of {activeInstitution.name} appear here.</p></div><SearchBox label="Search people" value={search} onChange={setSearch} /></div>
                  <PeopleTable members={filteredMembers} />
                  <div className="access-note"><ShieldCheck size={17} /><span>Teachers, parents, and staff are scoped to this institution. Other schools cannot see this roster.</span></div>
                </section>
              )}

              {page === 'attendance' && (
                <section className="content-card institution-card attendance-page">
                  <div className="card-heading"><div><h2>Attendance overview</h2><p>Sunday, December 27, 2026 · All grades</p></div><button className="button button-quiet date-button"><CalendarDays size={16} /> Today <ChevronDown size={15} /></button></div>
                  <div className="attendance-kpis"><div><span>Present</span><strong>1,142</strong><small className="green-text"><ArrowUpRight size={14} /> 2.4% vs. last week</small></div><div><span>Absent</span><strong>73</strong><small className="red-text"><ArrowDownRight size={14} /> 0.6% vs. last week</small></div><div><span>Late arrivals</span><strong>33</strong><small>2.6% of students</small></div><div><span>Attendance rate</span><strong>{activeInstitution.attendance}%</strong><small>Institution-wide today</small></div></div>
                  <div className="table-heading"><div><h3>Student check-ins</h3><span>Sample attendance records</span></div><SearchBox label="Search students" /></div>
                  <AttendanceTable />
                </section>
              )}
            </>
          )}
          <PageFooter onNotify={showNotice} />
        </div>
      </main>
      {showMemberForm && (
        <Modal title="Add a person" subtitle={`Invite someone to ${activeInstitution.name}.`} onClose={() => setShowMemberForm(false)}>
          <form className="form-grid" onSubmit={addMember}>
            <label className="full-field">Full name<input name="name" placeholder="e.g. Taylor Morgan" required autoFocus /></label>
            <label className="full-field">Email address<input name="email" type="email" placeholder="name@example.com" required /></label>
            <label className="full-field">Give access as<select name="role" defaultValue="Teacher"><option>Teacher</option><option>Parent</option><option>Staff</option></select></label>
            <p className="invite-hint full-field"><ShieldCheck size={16} /> This person will only have access to {activeInstitution.name}.</p>
            <div className="modal-actions full-field"><button type="button" className="button button-quiet" onClick={() => setShowMemberForm(false)}>Cancel</button><button type="submit" className="button button-primary"><Plus size={16} /> Send invitation</button></div>
          </form>
        </Modal>
      )}
      {notice && <Toast message={notice} onClose={() => setNotice('')} />}
    </div>
  )
}

function Topbar({ userName, search, onSearch, onCreate, onNotify, onSignOut }: { userName: string; search: string; onSearch: (value: string) => void; onCreate: () => void; onNotify: (message: string) => void; onSignOut: () => void }) {
  return (
    <header className="topbar">
      <SearchBox label="Search students, staff, classes, fees..." value={search} onChange={onSearch} />
      <div className="topbar-actions">
        <button type="button" className="topbar-create" onClick={onCreate}><Plus size={15} /> Create</button>
        <button type="button" className="icon-button topbar-notifications" aria-label="Notifications" onClick={() => onNotify('You are all caught up on notifications.')}><Bell size={17} /><i>12</i></button>
        <button type="button" className="icon-button" aria-label="Help" onClick={() => onNotify('Help center is part of the demo experience.')}><CircleHelp size={17} /></button>
        <button type="button" className="topbar-user" aria-label="Sign out" onClick={onSignOut}>
          <span className="avatar avatar-blue">{getInitials(userName)}</span>
          <span><strong>{userName}</strong><small>Institution Admin</small></span>
          <ChevronDown size={14} />
        </button>
      </div>
    </header>
  )
}

function SearchBox({ label, value, onChange }: { label: string; value?: string; onChange?: (value: string) => void }) {
  return <div className="search-box"><Search size={16} /><input aria-label={label} placeholder={label} value={value} onChange={onChange ? (event) => onChange(event.target.value) : undefined} /></div>
}

function PageFooter({ onNotify }: { onNotify: (message: string) => void }) {
  return <footer className="page-footer"><span>© 2026 EduManage</span><span>Made for better learning <span className="footer-heart">♥</span></span><button onClick={() => onNotify('Help center is part of the demo experience.')}>Help & support</button></footer>
}

export default App
