import { useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  ChevronDown,
  CircleCheck,
  CreditCard,
  Download,
  ExternalLink,
  Filter,
  GraduationCap,
  Mail,
  MoreHorizontal,
  Plus,
  Search,
  Users,
  X,
} from 'lucide-react'
import type { ReactNode } from 'react'
import type { Institution, InstitutionOnboardingDraft, InstitutionType } from '../../types/attendance'
import './AllInstitutionsPage.css'

type Status = 'Active' | 'Trial' | 'Expiring' | 'Inactive'
type StatusTab = 'All' | Status
type DetailTab = 'Overview' | 'Subscription' | 'Users' | 'More'
type Plan = InstitutionOnboardingDraft['plan']

const plans: Plan[] = ['Starter', 'Professional', 'Enterprise']
const types: InstitutionType[] = ['School', 'College', 'University', 'Coaching Centre', 'Training Institute', 'Preschool', 'Other']

type Props = {
  institutions: Institution[]
  search: string
  onSearch: (value: string) => void
  onCreateInstitution: () => void
  onOpenAdmin: (institutionId: string) => void
  onNotify: (message: string) => void
}

export function AllInstitutionsPage({ institutions, search, onSearch, onCreateInstitution, onOpenAdmin, onNotify }: Props) {
  const [selectedId, setSelectedId] = useState(institutions[0]?.id ?? '')
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set())
  const [statusTab, setStatusTab] = useState<StatusTab>('All')
  const [typeFilter, setTypeFilter] = useState('')
  const [planFilter, setPlanFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [dateFilter, setDateFilter] = useState('All time')
  const [detailTab, setDetailTab] = useState<DetailTab>('Overview')
  const [bulkMenuOpen, setBulkMenuOpen] = useState(false)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [currentPage, setCurrentPage] = useState(1)

  const statusOf = (institution: Institution): Status => institution.status ?? 'Active'
  const planOf = (institution: Institution): Plan => institution.plan ?? 'Professional'
  const selected = selectedId ? institutions.find((institution) => institution.id === selectedId) : undefined
  const activeCount = institutions.filter((institution) => statusOf(institution) === 'Active').length
  const dueCount = institutions.filter((institution) => statusOf(institution) === 'Expiring').length
  const studentCount = institutions.reduce((total, institution) => total + institution.students, 0)
  const countForTab = (tab: StatusTab) => tab === 'All' ? institutions.length : institutions.filter((institution) => statusOf(institution) === tab).length
  const filteredInstitutions = institutions.filter((institution) => {
    const query = search.trim().toLowerCase()
    const matchesSearch = !query || [
      institution.name,
      institution.city,
      institution.type,
      institution.code ?? '',
      institution.adminName,
      institution.adminEmail,
    ].some((value) => value.toLowerCase().includes(query))
    const matchesTab = statusTab === 'All' || statusOf(institution) === statusTab
    const matchesType = !typeFilter || institution.type === typeFilter
    const matchesPlan = !planFilter || planOf(institution) === planFilter
    const matchesStatus = !statusFilter || statusOf(institution) === statusFilter
    const matchesDate = matchesCreatedDate(institution.createdAt, dateFilter)
    return matchesSearch && matchesTab && matchesType && matchesPlan && matchesStatus && matchesDate
  })
  const pageCount = Math.max(1, Math.ceil(filteredInstitutions.length / rowsPerPage))
  const displayedPage = Math.min(currentPage, pageCount)
  const firstVisibleIndex = (displayedPage - 1) * rowsPerPage
  const visibleInstitutions = filteredInstitutions.slice(firstVisibleIndex, firstVisibleIndex + rowsPerPage)

  const toggleSelected = (id: string) => {
    setSelectedIds((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleAllVisible = () => {
    setSelectedIds((current) => {
      const next = new Set(current)
      const allSelected = visibleInstitutions.every((institution) => next.has(institution.id))
      visibleInstitutions.forEach((institution) => allSelected ? next.delete(institution.id) : next.add(institution.id))
      return next
    })
  }

  const clearFilters = () => {
    onSearch('')
    setTypeFilter('')
    setPlanFilter('')
    setStatusFilter('')
    setDateFilter('All time')
    setStatusTab('All')
  }

  const startBulkAction = (action: string) => {
    setBulkMenuOpen(false)
    if (selectedIds.size === 0) {
      onNotify('Select at least one institution to use a bulk action.')
      return
    }
    onNotify(`${action} is a demo action for ${selectedIds.size} selected ${selectedIds.size === 1 ? 'institution' : 'institutions'}.`)
  }

  return (
    <section className="all-institutions-page">
      <header className="all-institutions-heading">
        <div>
          <div className="all-institutions-breadcrumb"><span>Super Admin</span><ArrowRight size={13} /><span>Institutions</span><ArrowRight size={13} /><strong>All Institutions</strong></div>
          <h1><Building2 size={26} /> Institutions</h1>
          <p>Manage all registered schools, colleges, and coaching centres on your platform.</p>
        </div>
        <div className="all-institutions-heading-actions">
          <button type="button" className="institutions-quiet-button" onClick={() => onNotify('Institution list export is a demo action.')}><Download size={15} /> Export</button>
          <div className="bulk-action-wrap">
            <button type="button" className="institutions-quiet-button" aria-expanded={bulkMenuOpen} onClick={() => setBulkMenuOpen((open) => !open)}><Filter size={15} /> Bulk Action <ChevronDown size={14} /></button>
            {bulkMenuOpen && <div className="bulk-action-menu"><button type="button" onClick={() => startBulkAction('Export selected')}>Export selected</button><button type="button" onClick={() => startBulkAction('Update selected status')}>Update selected status</button><button type="button" onClick={() => { setSelectedIds(new Set()); setBulkMenuOpen(false) }}>Clear selection</button></div>}
          </div>
          <button type="button" className="institutions-create-button" onClick={onCreateInstitution}><Plus size={16} /> Create Institution</button>
        </div>
      </header>

      <div className="institution-summary-grid">
        <SummaryCard icon={<Building2 size={20} />} tone="blue" label="Total Institutions" value={institutions.length.toLocaleString()} detail="Registered on platform" change="+12.8%" />
        <SummaryCard icon={<GraduationCap size={20} />} tone="green" label="Active Institutions" value={activeCount.toLocaleString()} detail={`${institutions.length ? Math.round((activeCount / institutions.length) * 100) : 0}% of total`} change="+14.1%" />
        <SummaryCard icon={<Users size={20} />} tone="purple" label="Total Students" value={studentCount.toLocaleString()} detail="Across all institutions" change="+18.4%" />
        <SummaryCard icon={<CreditCard size={20} />} tone="orange" label="Due for Renewal" value={dueCount.toLocaleString()} detail="Next 30 days" change={dueCount ? 'Review' : 'On track'} />
      </div>

      <div className="institution-workspace">
        <main className="institution-list-column">
          <section className="institution-list-card">
            <nav className="institution-status-tabs" aria-label="Filter institutions by status">
              {(['All', 'Active', 'Trial', 'Expiring', 'Inactive'] as StatusTab[]).map((tab) => (
                <button type="button" key={tab} className={statusTab === tab ? 'selected' : ''} onClick={() => setStatusTab(tab)}>
                  {tab === 'Expiring' ? 'Expiring Soon' : tab} <span>{countForTab(tab)}</span>
                </button>
              ))}
            </nav>

            <div className="institution-filter-row">
              <label className="institution-table-search"><Search size={16} /><input aria-label="Search institution table" placeholder="Search by institution name, code, admin..." value={search} onChange={(event) => onSearch(event.target.value)} /></label>
              <label className="institution-filter"><span>Type</span><select aria-label="Filter by institution type" value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}><option value="">All Types</option>{types.map((type) => <option key={type}>{type}</option>)}</select></label>
              <label className="institution-filter"><span>Plan</span><select aria-label="Filter by subscription plan" value={planFilter} onChange={(event) => setPlanFilter(event.target.value)}><option value="">All Plans</option>{plans.map((plan) => <option key={plan}>{plan}</option>)}</select></label>
              <label className="institution-filter"><span>Status</span><select aria-label="Filter by status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option value="">All Status</option>{(['Active', 'Trial', 'Expiring', 'Inactive'] as Status[]).map((status) => <option key={status} value={status}>{status === 'Expiring' ? 'Expiring Soon' : status}</option>)}</select></label>
              <label className="institution-filter date-filter"><span>Created Date</span><select aria-label="Filter by creation date" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)}><option>All time</option><option>Last 30 days</option><option>Last 90 days</option><option>This year</option></select></label>
              <button type="button" className="institution-reset-button" onClick={clearFilters}><X size={14} /> Reset</button>
            </div>

            <div className="institution-table-scroll">
              <table className="institution-directory-table">
                <thead><tr>
                  <th><input type="checkbox" aria-label="Select all visible institutions" checked={visibleInstitutions.length > 0 && visibleInstitutions.every((institution) => selectedIds.has(institution.id))} onChange={toggleAllVisible} /></th>
                  <th>INSTITUTION</th><th>CODE</th><th>TYPE</th><th>ADMIN</th><th>STUDENTS</th><th>PLAN</th><th>RENEWAL DATE</th><th>STATUS</th><th>ACTIONS</th>
                </tr></thead>
                <tbody>
                  {visibleInstitutions.map((institution, index) => {
                    const plan = planOf(institution)
                    const status = statusOf(institution)
                    const code = institution.code ?? `EDU${String(5001 + index).padStart(4, '0')}`
                    return (
                      <tr key={institution.id} className={selected?.id === institution.id ? 'row-selected' : ''}>
                        <td><input type="checkbox" aria-label={`Select ${institution.name}`} checked={selectedIds.has(institution.id)} onChange={() => toggleSelected(institution.id)} /></td>
                        <td><button type="button" className="institution-name-cell" onClick={() => setSelectedId(institution.id)}><span className={`institution-logo-token logo-tone-${index % 4}`}><Building2 size={17} /></span><span><strong>{institution.name}</strong><small>{institution.city}</small></span></button></td>
                        <td><span className="institution-code">{code}</span></td>
                        <td><span className={`institution-type-tag type-tone-${index % 4}`}>{institution.type}</span></td>
                        <td><span className="institution-admin-cell"><i>{institution.adminName.split(' ').map((part) => part[0]).slice(0, 2).join('')}</i><span><strong>{institution.adminName}</strong><small>{institution.adminEmail}</small></span></span></td>
                        <td className="institution-student-count">{institution.students.toLocaleString()}</td>
                        <td><span className={`institution-plan-tag plan-${plan.toLowerCase()}`}>{plan}</span></td>
                        <td>{institution.renewalDate ?? '—'}</td>
                        <td><span className={`institution-status-tag status-${status.toLowerCase()}`}><i />{status === 'Expiring' ? 'Expiring' : status}</span></td>
                        <td><button type="button" className="institution-row-more" aria-label={`View ${institution.name} details`} onClick={() => setSelectedId(institution.id)}><MoreHorizontal size={17} /></button></td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
              {filteredInstitutions.length === 0 && <div className="institution-empty-state"><Building2 size={25} /><strong>No institutions found</strong><span>Adjust your search or filters to see matching institutions.</span></div>}
            </div>

            <footer className="institution-table-footer">
              <span>Showing {filteredInstitutions.length ? firstVisibleIndex + 1 : 0}–{Math.min(firstVisibleIndex + rowsPerPage, filteredInstitutions.length)} of {filteredInstitutions.length} institutions</span>
              <div className="institution-pagination">
                <button type="button" aria-label="Previous page" disabled={displayedPage === 1} onClick={() => setCurrentPage((page) => Math.max(page - 1, 1))}><ArrowRight size={14} className="pagination-prev" /></button>
                {Array.from({ length: Math.min(pageCount, 5) }, (_, index) => index + 1).map((page) => <button type="button" key={page} className={displayedPage === page ? 'current-page' : ''} aria-label={`Page ${page}`} onClick={() => setCurrentPage(page)}>{page}</button>)}
                {pageCount > 5 && <><span>…</span><button type="button" aria-label={`Page ${pageCount}`} onClick={() => setCurrentPage(pageCount)}>{pageCount}</button></>}
                <button type="button" aria-label="Next page" disabled={displayedPage >= pageCount} onClick={() => setCurrentPage((page) => Math.min(page + 1, pageCount))}><ArrowRight size={14} /></button>
                <label>Rows per page <select aria-label="Rows per page" value={rowsPerPage} onChange={(event) => { setRowsPerPage(Number(event.target.value)); setCurrentPage(1) }}><option value={10}>10</option><option value={25}>25</option><option value={50}>50</option></select></label>
              </div>
            </footer>
          </section>
        </main>

        {selected ? (
          <aside className="institution-details-panel">
            <div className="institution-detail-banner"><span className="detail-campus-building"><Building2 size={30} /></span><button type="button" aria-label="Close institution details" onClick={() => setSelectedId('')}><X size={17} /></button></div>
            <div className="institution-detail-identity"><span className="detail-logo-token"><Building2 size={27} /></span><div><h2>{selected.name}</h2><p>{selected.code ?? 'Institution'} <span>·</span><b><i />{statusOf(selected)}</b></p></div><button type="button" aria-label="Edit institution details" onClick={() => onNotify(`Editing ${selected.name} is a demo action.`)}>✎</button></div>
            <nav className="institution-detail-tabs" aria-label="Institution details">
              {(['Overview', 'Subscription', 'Users', 'More'] as DetailTab[]).map((tab) => <button type="button" key={tab} className={detailTab === tab ? 'selected' : ''} onClick={() => setDetailTab(tab)}>{tab}{tab === 'More' && <ChevronDown size={12} />}</button>)}
            </nav>
            <div className="institution-detail-content">
              {detailTab === 'Overview' && <DetailOverview institution={selected} plan={planOf(selected)} />}
              {detailTab === 'Subscription' && <div className="institution-detail-block"><h3><CreditCard size={16} /> Subscription</h3><DetailRow label="Current Plan" value={planOf(selected)} /><DetailRow label="Billing Cycle" value="Not configured" /><DetailRow label="Renewal Date" value={selected.renewalDate ?? 'Not set'} /><DetailRow label="Students" value={`${selected.students.toLocaleString()} / ${planOf(selected) === 'Starter' ? '500' : planOf(selected) === 'Professional' ? '5,000' : 'Unlimited'}`} /><DetailRow label="Branches" value={String(selected.branches?.length ?? 1)} /></div>}
              {detailTab === 'Users' && <div className="institution-detail-block"><h3><Users size={16} /> Institution Users</h3><DetailRow label="Primary Admin" value={selected.adminName} /><DetailRow label="Admin Email" value={selected.adminEmail} /><DetailRow label="Teaching & Staff" value={String(selected.staff)} /><DetailRow label="Access" value="Institution-level" /></div>}
              {detailTab === 'More' && <div className="institution-detail-block"><h3><Building2 size={16} /> More Details</h3><DetailRow label="Institution Type" value={selected.type} /><DetailRow label="Affiliation / Board" value={selected.affiliation ?? 'Not provided'} /><DetailRow label="Established" value={selected.establishedYear ?? 'Not provided'} /><DetailRow label="Website" value={selected.website ?? 'Not configured'} /><DetailRow label="Registration No." value={selected.registrationNumber ?? 'Not provided'} /></div>}
            </div>
            <div className="institution-quick-actions">
              <h3>Quick Actions</h3>
              <div><button type="button" onClick={() => onOpenAdmin(selected.id)}><Users size={15} /> Manage Users</button><button type="button" onClick={() => onNotify(`Subscription details for ${selected.name} are in demo mode.`)}><CreditCard size={15} /> View Subscription</button><button type="button" onClick={() => onNotify(`Branch management for ${selected.name} is available in its Admin workspace.`)}><Building2 size={15} /> Add Branch</button><button type="button" onClick={() => onNotify(`Notification to ${selected.name} is a demo action.`)}><Mail size={15} /> Send Notification</button></div>
              <button type="button" className="institution-login-button" onClick={() => onOpenAdmin(selected.id)}>Login to Institution Dashboard <ExternalLink size={14} /></button>
            </div>
          </aside>
        ) : <aside className="institution-details-panel institution-details-empty"><Building2 size={28} /><strong>Select an institution</strong><span>Choose a row to view its details and quick actions.</span></aside>}
      </div>
    </section>
  )
}

function SummaryCard({ icon, tone, label, value, detail, change }: { icon: ReactNode; tone: string; label: string; value: string; detail: string; change: string }) {
  return <article className={`institution-summary-card summary-${tone}`}><span className="institution-summary-icon">{icon}</span><div><small>{label}</small><strong>{value}</strong><span>{detail}</span></div><b><ArrowUpRight size={12} />{change}</b></article>
}

function DetailOverview({ institution, plan }: { institution: Institution; plan: Plan }) {
  const address = [institution.addressLine1, institution.city, institution.state, institution.country].filter(Boolean).join(', ') || institution.city
  return <div className="institution-detail-block">
    <h3><CircleCheck size={16} /> Institution Details</h3>
    <DetailRow label="Institution Type" value={institution.type} />
    <DetailRow label="Established" value={institution.establishedYear ?? 'Not provided'} />
    <DetailRow label="Admin" value={institution.adminName} />
    <DetailRow label="Registered Email" value={institution.officialEmail ?? institution.adminEmail} />
    <DetailRow label="Address" value={address} />
    <DetailRow label="Students" value={institution.students.toLocaleString()} />
    <DetailRow label="Teachers" value={String(institution.staff)} />
    <DetailRow label="Branches" value={String(institution.branches?.length ?? 1)} />
    <DetailRow label="Current Plan" value={plan} />
    <DetailRow label="Renewal Date" value={institution.renewalDate ?? 'Not set'} />
  </div>
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return <div className="institution-detail-row"><span>{label}</span><strong>{value}</strong></div>
}

function matchesCreatedDate(createdAt: string | undefined, range: string) {
  if (range === 'All time') return true
  if (!createdAt) return false
  const created = new Date(createdAt)
  if (Number.isNaN(created.getTime())) return false
  const now = new Date()
  if (range === 'This year') return created.getFullYear() === now.getFullYear()
  const days = range === 'Last 30 days' ? 30 : 90
  const cutoff = new Date(now)
  cutoff.setDate(now.getDate() - days)
  return created >= cutoff && created <= now
}
