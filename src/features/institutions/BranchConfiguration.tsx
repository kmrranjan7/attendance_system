import { useState } from 'react'
import {
  ArrowRight,
  Building2,
  Check,
  CircleHelp,
  Edit3,
  MapPin,
  Plus,
  ShieldCheck,
  Trash2,
  UserRound,
  X,
} from 'lucide-react'
import type { InstitutionBranch, InstitutionOnboardingDraft } from '../../types/attendance'
import './BranchConfiguration.css'

type PlanName = InstitutionOnboardingDraft['plan']
type BranchFields = Omit<InstitutionBranch, 'id' | 'status'>

const branchAdmins = ['Priya Sharma', 'Amit Gupta', 'Rohan Mehta', 'Ananya Singh']
const planLimits: Record<PlanName, { students: string; branches: number | 'Unlimited'; admins: string; storage: string }> = {
  Starter: { students: '500', branches: 1, admins: '5', storage: '25 GB' },
  Professional: { students: '5,000', branches: 5, admins: '20', storage: '100 GB' },
  Enterprise: { students: 'Unlimited', branches: 'Unlimited', admins: 'Unlimited', storage: '1 TB' },
}

type Props = {
  branches: InstitutionBranch[]
  multipleBranches: boolean
  plan: PlanName
  currentStep: number
  steps: string[]
  onBranchesChange: (branches: InstitutionBranch[]) => void
  onMultipleBranchesChange: (enabled: boolean) => void
}

const nextBranchCode = (branches: InstitutionBranch[]) => {
  const usedCodes = new Set(branches.map((item) => item.code))
  let number = 1
  while (usedCodes.has(`BR${String(number).padStart(3, '0')}`)) number += 1
  return `BR${String(number).padStart(3, '0')}`
}

const blankBranch = (code: string): BranchFields => ({
  name: '',
  code,
  address: '',
  contact: '',
  administrator: '',
})

export function BranchConfiguration({
  branches,
  multipleBranches,
  plan,
  currentStep,
  steps,
  onBranchesChange,
  onMultipleBranchesChange,
}: Props) {
  const [branch, setBranch] = useState<BranchFields>(() => blankBranch(nextBranchCode(branches)))
  const [editingId, setEditingId] = useState<string | null>(null)
  const [errors, setErrors] = useState<Partial<Record<keyof BranchFields, string>>>({})
  const [planDetailsOpen, setPlanDetailsOpen] = useState(false)
  const limits = planLimits[plan]
  const isAtLimit = limits.branches !== 'Unlimited' && branches.length >= limits.branches
  const progress = Math.round((currentStep / steps.length) * 100)

  const updateField = <K extends keyof BranchFields>(key: K, value: BranchFields[K]) => {
    setBranch((current) => ({ ...current, [key]: value }))
    setErrors((current) => {
      if (!current[key]) return current
      const next = { ...current }
      delete next[key]
      return next
    })
  }

  const resetForm = (currentBranches = branches) => {
    setBranch(blankBranch(nextBranchCode(currentBranches)))
    setEditingId(null)
    setErrors({})
  }

  const saveBranch = () => {
    const nextErrors: typeof errors = {}
    if (!branch.name.trim()) nextErrors.name = 'Enter a branch name.'
    if (!branch.address.trim()) nextErrors.address = 'Enter the branch address.'
    if (!branch.contact.trim()) nextErrors.contact = 'Enter a contact number.'
    if (!branch.administrator) nextErrors.administrator = 'Choose a branch administrator.'
    if (!multipleBranches && branches.length > 0 && !editingId) {
      nextErrors.name = 'Turn on multiple branches to add another campus.'
    }
    if (isAtLimit && !editingId) {
      nextErrors.name = `The ${plan} plan allows ${limits.branches} ${limits.branches === 1 ? 'branch' : 'branches'}.`
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const updatedBranches: InstitutionBranch[] = editingId
      ? branches.map((item) => item.id === editingId ? { ...item, ...branch } : item)
      : [...branches, { ...branch, code: nextBranchCode(branches), id: `branch-${Date.now()}-${branches.length}`, status: 'Active' }]
    onBranchesChange(updatedBranches)
    resetForm(updatedBranches)
  }

  const editBranch = (item: InstitutionBranch) => {
    setBranch({ name: item.name, code: item.code, address: item.address, contact: item.contact, administrator: item.administrator })
    setEditingId(item.id)
    setErrors({})
  }

  const removeBranch = (id: string) => {
    const nextBranches = branches.filter((item) => item.id !== id)
    onBranchesChange(nextBranches)
    if (editingId === id) resetForm(nextBranches)
    else setBranch((current) => ({ ...current, code: nextBranchCode(nextBranches) }))
  }

  return (
    <div className="branch-configuration-layout">
      <div className="branch-main-column">
        <section className="branch-multiple-toggle">
          <span className="branch-toggle-icon"><BuildingIcon /></span>
          <span><strong>Multiple Branches</strong><small>Enable to add and manage multiple branches for this institution.</small></span>
          <label className="toggle-switch" aria-label="Enable multiple branches">
            <input type="checkbox" checked={multipleBranches} onChange={(event) => onMultipleBranchesChange(event.target.checked)} />
            <i />
          </label>
        </section>

        <section className="branch-form-card">
          <div className="branch-section-heading"><div><h3>{editingId ? 'Edit Branch Details' : 'Add Branch Details'}</h3><p>Fields marked <b>*</b> are required.</p></div><span className="branch-count-pill">{branches.length} of {limits.branches} {limits.branches === 1 ? 'branch' : 'branches'}</span></div>
          <div className="branch-form-grid">
            <BranchTextField label="Branch Name" required value={branch.name} error={errors.name} placeholder="e.g. Main Campus" onChange={(value) => updateField('name', value)} />
            <BranchTextField label="Branch Code" value={branch.code} disabled badge="Auto-generated" onChange={(value) => updateField('code', value.toUpperCase())} />
            <label className={`branch-field branch-address-field ${errors.address ? 'field-invalid' : ''}`}><span>Branch Address <b>*</b></span><div className="branch-address-wrap"><MapPin size={15} /><textarea value={branch.address} placeholder="Street address, city, state, postal code" onChange={(event) => updateField('address', event.target.value)} aria-invalid={Boolean(errors.address)} /></div>{errors.address && <small className="branch-field-error">{errors.address}</small>}</label>
            <BranchTextField label="Branch Contact Number" required type="tel" value={branch.contact} error={errors.contact} placeholder="+91 98765 43210" onChange={(value) => updateField('contact', value)} />
            <label className={`branch-field ${errors.administrator ? 'field-invalid' : ''}`}><span>Branch Administrator <b>*</b></span><div className="branch-select-wrap"><UserRound size={15} /><select value={branch.administrator} onChange={(event) => updateField('administrator', event.target.value)}><option value="">Select an administrator</option>{branchAdmins.map((admin) => <option key={admin} value={admin}>{admin}</option>)}</select></div>{errors.administrator && <small className="branch-field-error">{errors.administrator}</small>}</label>
            <div className="branch-field"><span>Maximum Branches (Plan Limit) <CircleHelp size={12} /></span><div className="branch-limit-input"><ShieldCheck size={14} /><strong>{limits.branches === 'Unlimited' ? 'Unlimited' : `${limits.branches} ${limits.branches === 1 ? 'Branch' : 'Branches'}`}</strong></div><small className="branch-limit-hint">Based on selected subscription plan: <b>{plan}</b></small></div>
          </div>
          <div className="branch-form-actions"><button type="button" className="branch-clear" onClick={() => resetForm()}><X size={14} /> Clear</button><button type="button" className="branch-add" onClick={saveBranch}>{editingId ? <Check size={14} /> : <Plus size={14} />}{editingId ? 'Save Changes' : 'Add Branch'}</button></div>
        </section>

        <section className="configured-branches-card">
          <div className="branch-section-heading"><div><h3><BuildingIcon /> Configured Branches <span>({branches.length} of {limits.branches})</span></h3><p>Branches registered for this institution.</p></div></div>
          {branches.length === 0 ? (
            <div className="branches-empty"><BuildingIcon /><span><strong>No branches configured yet</strong><small>Add a branch above to build your institution network.</small></span></div>
          ) : (
            <div className="configured-branches-table"><table><thead><tr><th>BRANCH NAME</th><th>BRANCH CODE</th><th>ADDRESS</th><th>CONTACT</th><th>ADMINISTRATOR</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>
              {branches.map((item, index) => <tr key={item.id}><td><span className="branch-table-name"><i className={`branch-table-icon branch-icon-${index % 3}`}><BuildingIcon /></i><span><strong>{item.name}</strong>{index === 0 && <small>Primary</small>}</span></span></td><td><span className="branch-code-pill">{item.code}</span></td><td className="branch-table-address">{item.address}</td><td>{item.contact}</td><td><span className="branch-admin-cell"><i>{item.administrator.split(' ').map((part) => part[0]).slice(0, 2).join('')}</i>{item.administrator}</span></td><td><span className="branch-status"><i />{item.status}</span></td><td><span className="branch-row-actions"><button type="button" aria-label={`Edit ${item.name}`} onClick={() => editBranch(item)}><Edit3 size={14} /></button><button type="button" aria-label={`Delete ${item.name}`} onClick={() => removeBranch(item.id)}><Trash2 size={14} /></button></span></td></tr>)}
            </tbody></table></div>
          )}
        </section>
      </div>

      <aside className="branch-aside">
        <section className="branch-progress-card">
          <div className="branch-aside-heading"><h3>Institution Setup Progress</h3></div>
          <div className="branch-progress-summary"><div className="progress-ring" style={{ background: `conic-gradient(#7042df ${progress}%, #e8eaf2 ${progress}% 100%)` }}><span>{progress}%</span></div><span><strong>Step {currentStep + 1} of {steps.length}</strong><small>In progress</small></span></div>
          <ol className="branch-progress-steps">{steps.map((label, index) => <li className={`${index < currentStep ? 'done' : ''} ${index === currentStep ? 'active' : ''}`} key={label}><i>{index < currentStep ? <Check size={10} /> : index + 1}</i><span>{label}</span></li>)}</ol>
        </section>
        <section className="branch-current-plan">
          <div className="branch-plan-title"><span>♛</span><span><small>Current Plan (Selected)</small><strong>{plan}</strong></span></div>
          <div className="branch-plan-detail"><span>Max Students</span><strong>{limits.students}</strong></div>
          <div className="branch-plan-detail"><span>Max Branches</span><strong>{limits.branches}</strong></div>
          <div className="branch-plan-detail"><span>Max Admin Users</span><strong>{limits.admins}</strong></div>
          <div className="branch-plan-detail"><span>Storage</span><strong>{limits.storage}</strong></div>
          <button type="button" className="branch-view-plan" onClick={() => setPlanDetailsOpen((current) => !current)}>{planDetailsOpen ? 'Hide Plan Details' : 'View Plan Details'} <ArrowRight size={13} /></button>
          {planDetailsOpen && <p className="branch-plan-details-note" role="status">{plan} includes {limits.students} students, {limits.branches} branches, {limits.admins} admin users, and {limits.storage} storage.</p>}
        </section>
      </aside>
    </div>
  )
}

function BranchTextField({ label, value, onChange, required = false, type = 'text', placeholder, error, disabled = false, badge }: { label: string; value: string; onChange: (value: string) => void; required?: boolean; type?: string; placeholder?: string; error?: string; disabled?: boolean; badge?: string }) {
  return (
    <label className={`branch-field ${error ? 'field-invalid' : ''}`}><span>{label} {required && <b>*</b>} {badge && <small className="field-badge">{badge}</small>}</span><input type={type} value={value} placeholder={placeholder} disabled={disabled} onChange={(event) => onChange(event.target.value)} aria-invalid={Boolean(error)} />{error && <small className="branch-field-error">{error}</small>}</label>
  )
}

function BuildingIcon() {
  return <Building2 size={15} />
}
