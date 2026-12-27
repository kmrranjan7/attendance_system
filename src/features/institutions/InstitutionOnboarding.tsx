import { useState, type ChangeEvent, type ReactNode } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Building2,
  Check,
  ChevronRight,
  CircleHelp,
  CloudUpload,
  Globe2,
  Landmark,
  Mail,
  MapPin,
  Palette,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import { BranchConfiguration } from './BranchConfiguration'
import type { InstitutionOnboardingDraft, InstitutionType } from '../../types/attendance'
import './InstitutionOnboarding.css'

const steps = [
  'Institution Information',
  'Address & Location',
  'Branch Configuration',
  'Administrator Account',
  'Subscription & Plan',
  'Branding & Theme',
  'Domain Configuration',
  'Review & Activate',
]

const institutionTypes: InstitutionType[] = [
  'School',
  'College',
  'University',
  'Coaching Centre',
  'Training Institute',
  'Preschool',
  'Other',
]

const emptyDraft = (institutionNumber: number): InstitutionOnboardingDraft => ({
  name: '',
  code: `SCH${String(5000 + institutionNumber).padStart(4, '0')}`,
  type: 'School',
  registrationNumber: '',
  affiliation: '',
  establishedYear: '',
  officialEmail: '',
  mobile: '',
  website: '',
  description: '',
  logoName: '',
  addressLine1: '',
  addressLine2: '',
  district: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
  timeZone: '',
  latitude: '',
  longitude: '',
  branches: [],
  multipleBranches: true,
  adminName: '',
  adminDesignation: '',
  adminEmail: '',
  adminPhone: '',
  adminUsername: '',
  adminRole: 'Institution Owner',
  adminPhotoName: '',
  sendInvitation: true,
  enableTwoFactor: true,
  sendWelcomeEmail: true,
  plan: 'Professional',
  billingCycle: 'Yearly',
  primaryColor: '#7139df',
  secondaryColor: '#17a67a',
  subdomain: '',
  customDomain: '',
  useCustomDomain: false,
  activateImmediately: true,
})

type Props = {
  institutionNumber: number
  initialDraft?: InstitutionOnboardingDraft
  onSaveDraft: (draft: InstitutionOnboardingDraft) => void
  onComplete: (draft: InstitutionOnboardingDraft) => void
  onCancel: () => void
}

export function InstitutionOnboarding({
  institutionNumber,
  initialDraft,
  onSaveDraft,
  onComplete,
  onCancel,
}: Props) {
  const [draft, setDraft] = useState<InstitutionOnboardingDraft>(() => initialDraft ?? emptyDraft(institutionNumber))
  const [step, setStep] = useState(0)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saved, setSaved] = useState(false)

  const update = <K extends keyof InstitutionOnboardingDraft>(key: K, value: InstitutionOnboardingDraft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }))
    setErrors((current) => {
      if (!current[key]) return current
      const next = { ...current }
      delete next[key]
      return next
    })
    setSaved(false)
  }

  const validateStep = () => {
    const requiredByStep: Record<number, (keyof InstitutionOnboardingDraft)[]> = {
      0: ['name', 'code', 'officialEmail', 'mobile', 'logoName'],
      1: ['addressLine1', 'district', 'city', 'state', 'postalCode', 'country', 'timeZone'],
      3: ['adminName', 'adminDesignation', 'adminEmail', 'adminPhone', 'adminUsername'],
    }
    const nextErrors: Record<string, string> = {}

    for (const key of requiredByStep[step] ?? []) {
      if (!String(draft[key]).trim()) {
        nextErrors[key] = key === 'logoName' ? 'Upload an institution logo to continue.' : 'This field is required.'
      }
    }
    if (step === 0 && draft.officialEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.officialEmail)) {
      nextErrors.officialEmail = 'Enter a valid email address.'
    }
    if (step === 3 && draft.adminEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.adminEmail)) {
      nextErrors.adminEmail = 'Enter a valid email address.'
    }
    if (step === 6 && draft.useCustomDomain && !draft.customDomain.trim()) {
      nextErrors.customDomain = 'Enter the custom domain to continue.'
    }
    if (step === 4) {
      const branchLimit = draft.plan === 'Starter' ? 1 : draft.plan === 'Professional' ? 5 : Infinity
      if (draft.branches.length > branchLimit) {
        nextErrors.plan = `Your ${draft.plan} plan supports ${branchLimit} ${branchLimit === 1 ? 'branch' : 'branches'}. Remove extra branches or choose Enterprise.`
      }
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const goNext = () => {
    if (!validateStep()) return
    if (step === steps.length - 1) {
      onComplete(draft)
      return
    }
    setStep((current) => current + 1)
  }

  const saveDraft = () => {
    onSaveDraft(draft)
    setSaved(true)
  }

  const handleLogo = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!['image/png', 'image/jpeg'].includes(file.type)) {
      setErrors((current) => ({ ...current, logoName: 'Choose a PNG or JPEG image.' }))
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      setErrors((current) => ({ ...current, logoName: 'The logo must be 2 MB or smaller.' }))
      return
    }
    update('logoName', file.name)
  }

  const handleAdminPhoto = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!['image/png', 'image/jpeg'].includes(file.type)) {
      setErrors((current) => ({ ...current, adminPhotoName: 'Choose a PNG or JPEG image.' }))
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      setErrors((current) => ({ ...current, adminPhotoName: 'The photo must be 2 MB or smaller.' }))
      return
    }
    update('adminPhotoName', file.name)
  }

  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <div className="institution-info-layout">
            <div className="onboarding-form-grid institution-details-grid">
              <TextField label="Institution Name" value={draft.name} required placeholder="e.g. Sunrise Public School" error={errors.name} onChange={(value) => update('name', value)} />
              <TextField label="Institution Code" value={draft.code} required placeholder="e.g. SPS001" error={errors.code} onChange={(value) => update('code', value.toUpperCase())} />
              <SelectField label="Institution Type" value={draft.type} required options={institutionTypes} onChange={(value) => update('type', value as InstitutionType)} />
              <TextField label="Registration Number" value={draft.registrationNumber} placeholder="e.g. REG/2026/4587" onChange={(value) => update('registrationNumber', value)} />
              <SelectField label="Affiliation / Board" value={draft.affiliation} placeholder="Select board or affiliation" options={['CBSE (Central Board of Secondary Education)', 'ICSE', 'State Board', 'IB', 'University Grants Commission', 'Other']} onChange={(value) => update('affiliation', value)} />
              <TextField label="Establishment Year" type="number" value={draft.establishedYear} placeholder="e.g. 2015" onChange={(value) => update('establishedYear', value)} />
              <TextField label="Official Email" type="email" value={draft.officialEmail} required placeholder="info@sunrise-school.edu.in" error={errors.officialEmail} onChange={(value) => update('officialEmail', value)} />
              <TextField label="Official Mobile" type="tel" value={draft.mobile} required placeholder="+91 98765 43210" error={errors.mobile} onChange={(value) => update('mobile', value)} />
              <TextField label="Website" type="url" value={draft.website} placeholder="https://www.yourschool.edu.in" onChange={(value) => update('website', value)} />
              <div className={`onboarding-field onboarding-logo-field ${errors.logoName ? 'has-error' : ''}`}>
                <span>Institution Logo <b className="required-star">*</b></span>
                <label className="logo-dropzone">
                  <CloudUpload size={23} />
                  <strong>{draft.logoName || 'Choose a logo to upload'}</strong>
                  <small>PNG, JPG, JPEG · Max 2 MB · Recommended 512 × 512 px</small>
                  <input type="file" accept="image/png,image/jpeg" onChange={handleLogo} aria-invalid={Boolean(errors.logoName)} />
                </label>
                {errors.logoName && <small className="field-error">{errors.logoName}</small>}
              </div>
              <label className="onboarding-field onboarding-description">
                <span>Institution Description <b className="optional-label">Optional</b></span>
                <textarea maxLength={500} value={draft.description} placeholder="Tell us about your institution, its mission, and the community it serves." onChange={(event) => update('description', event.target.value)} />
                <small className="character-count">{draft.description.length} / 500</small>
              </label>
            </div>
          </div>
        )
      case 1:
        return (
          <div className="location-step-layout">
            <div className="onboarding-form-grid location-fields">
              <SelectField label="Country" value={draft.country} required error={errors.country} options={['India', 'United States', 'United Kingdom', 'Canada', 'Australia', 'United Arab Emirates', 'Other']} onChange={(value) => update('country', value)} />
              <SelectField label="State / Province" value={draft.state} required error={errors.state} placeholder="Select a state" options={['Bihar', 'Rajasthan', 'Delhi', 'Uttar Pradesh', 'Maharashtra', 'Karnataka', 'Other']} onChange={(value) => update('state', value)} />
              <TextField label="District" value={draft.district} required placeholder="e.g. Jaipur" error={errors.district} onChange={(value) => update('district', value)} />
              <TextField label="City / Town" value={draft.city} required placeholder="e.g. Jaipur" error={errors.city} onChange={(value) => update('city', value)} />
              <TextField label="PIN Code" value={draft.postalCode} required placeholder="e.g. 302001" error={errors.postalCode} onChange={(value) => update('postalCode', value)} />
              <TextField label="Address Line 1" value={draft.addressLine1} required placeholder="Street address, building, or campus" error={errors.addressLine1} onChange={(value) => update('addressLine1', value)} />
              <TextField label="Address Line 2" value={draft.addressLine2} placeholder="Apartment, suite, landmark (optional)" onChange={(value) => update('addressLine2', value)} />
              <SelectField label="Time Zone" value={draft.timeZone} required error={errors.timeZone} options={['(GMT+05:30) India Standard Time — IST', '(GMT+00:00) Coordinated Universal Time — UTC', '(GMT-05:00) Eastern Time — ET', '(GMT+00:00) Greenwich Mean Time — GMT']} onChange={(value) => update('timeZone', value)} />
              <TextField label="Latitude" value={draft.latitude} placeholder="e.g. 26.9124" onChange={(value) => update('latitude', value)} />
              <TextField label="Longitude" value={draft.longitude} placeholder="e.g. 75.7873" onChange={(value) => update('longitude', value)} />
            </div>
            <LocationMapPreview draft={draft} />
          </div>
        )
      case 2:
        return (
          <BranchConfiguration
            branches={draft.branches}
            multipleBranches={draft.multipleBranches}
            plan={draft.plan}
            currentStep={step}
            steps={steps}
            onBranchesChange={(branches) => update('branches', branches)}
            onMultipleBranchesChange={(enabled) => update('multipleBranches', enabled)}
          />
        )
      case 3:
        return (
          <div className="admin-onboarding-layout">
            <div className="admin-form-column">
              <div className="admin-form-grid">
                <div className="admin-photo-panel">
                  <span className="admin-photo-avatar"><UserRound size={33} /></span>
                  <label className="admin-photo-upload"><CloudUpload size={18} /><strong>{draft.adminPhotoName || 'Upload Photo'}</strong><small>JPG, PNG · Max 2 MB</small><input type="file" accept="image/png,image/jpeg" onChange={handleAdminPhoto} /></label>
                  {errors.adminPhotoName && <small className="field-error">{errors.adminPhotoName}</small>}
                </div>
                <TextField label="Administrator Name" value={draft.adminName} required placeholder="e.g. Manish Kumar" error={errors.adminName} onChange={(value) => update('adminName', value)} />
                <SelectField label="Designation" value={draft.adminDesignation} required error={errors.adminDesignation} options={['Principal', 'Director', 'Administrator', 'Owner', 'Other']} onChange={(value) => update('adminDesignation', value)} />
                <TextField label="Email Address" type="email" value={draft.adminEmail} required placeholder="admin@sunrise-school.edu.in" error={errors.adminEmail} onChange={(value) => update('adminEmail', value)} />
                <TextField label="Mobile Number" type="tel" value={draft.adminPhone} required placeholder="+91 98765 43210" error={errors.adminPhone} onChange={(value) => update('adminPhone', value)} />
                <TextField label="Username" value={draft.adminUsername} required placeholder="e.g. principal.sunrise" error={errors.adminUsername} onChange={(value) => update('adminUsername', value.toLowerCase().replace(/[^a-z0-9._]/g, ''))} />
                <SelectField label="Role" value={draft.adminRole} required options={['Institution Owner', 'Admin']} onChange={(value) => update('adminRole', value as InstitutionOnboardingDraft['adminRole'])} />
              </div>
              <label className="admin-security-option"><input type="checkbox" checked={draft.sendInvitation} onChange={(event) => update('sendInvitation', event.target.checked)} /><span><strong>Account Activation (Invitation)</strong><small>Send a secure invitation so the administrator can set their password.</small></span></label>
              <label className="admin-security-option"><input type="checkbox" checked={draft.enableTwoFactor} onChange={(event) => update('enableTwoFactor', event.target.checked)} /><span><strong>Two-Factor Authentication (2FA)</strong><small>Require an additional verification code for sign-in.</small></span></label>
              <label className="admin-security-option admin-welcome-option"><input type="checkbox" checked={draft.sendWelcomeEmail} onChange={(event) => update('sendWelcomeEmail', event.target.checked)} /><span><strong>Send welcome email</strong><small>Include login instructions and institution details.</small></span></label>
            </div>
            <aside className="admin-account-aside">
              <section className="admin-invitation-card"><div className="invitation-art"><MailIcon /></div><h3>Password Invitation (Secure)</h3><ul><li><Check size={13} /> A secure link will be sent to the administrator’s email.</li><li><Check size={13} /> The administrator sets their own password.</li><li><Check size={13} /> No password is created or shared by the Super Admin.</li></ul></section>
              <section className="admin-summary-card"><h3><UserRound size={16} /> Account Summary</h3><SummaryRow label="Name" value={draft.adminName || '—'} /><SummaryRow label="Designation" value={draft.adminDesignation || '—'} /><SummaryRow label="Email" value={draft.adminEmail || '—'} /><SummaryRow label="Mobile" value={draft.adminPhone || '—'} /><SummaryRow label="Username" value={draft.adminUsername || '—'} /><SummaryRow label="Role" value={draft.adminRole} /><SummaryRow label="Activation" value={draft.sendInvitation ? 'Invitation (Email)' : 'Manual setup'} /><SummaryRow label="2FA" value={draft.enableTwoFactor ? 'Enabled' : 'Disabled'} /></section>
            </aside>
          </div>
        )
      case 4:
        return (
          <div className="plan-options">
            {([
              { name: 'Starter', price: '₹1,499', detail: 'For growing institutions', features: ['Up to 500 students · 1 branch', 'Up to 5 Admin users', '25 GB storage · Email support'] },
              { name: 'Professional', price: '₹3,999', detail: 'Everything you need to scale', features: ['Up to 5,000 students · 5 branches', 'Up to 20 Admin users', '100 GB storage · Priority support'] },
              { name: 'Enterprise', price: 'Custom', detail: 'For large organizations', features: ['Unlimited students and branches', 'Unlimited Admin users', '1 TB storage · Dedicated support'] },
            ] as const).map((plan) => (
              <button type="button" className={`plan-option ${draft.plan === plan.name ? 'selected' : ''}`} key={plan.name} onClick={() => update('plan', plan.name)}>
                {plan.name === 'Professional' && <span className="recommended-plan">MOST POPULAR</span>}
                <span className="plan-option-radio">{draft.plan === plan.name && <i />}</span>
                <strong>{plan.name}</strong><small>{plan.detail}</small><b>{plan.price}<em>{plan.price === 'Custom' ? '' : ' / month'}</em></b>
                <span className="plan-features">{plan.features.map((feature) => <span key={feature}><Check size={13} />{feature}</span>)}</span>
              </button>
            ))}
            {errors.plan && <p className="plan-validation-error" role="alert">{errors.plan}</p>}
            <div className="billing-choice"><strong>Billing cycle</strong><button type="button" className={draft.billingCycle === 'Monthly' ? 'chosen' : ''} onClick={() => update('billingCycle', 'Monthly')}>Monthly</button><button type="button" className={draft.billingCycle === 'Yearly' ? 'chosen' : ''} onClick={() => update('billingCycle', 'Yearly')}>Yearly <span>Save 15%</span></button></div>
          </div>
        )
      case 5:
        return (
          <div className="branding-step">
            <div><h3>Choose your institution colors</h3><p>These colors will personalize the Admin workspace and sign-in experience.</p></div>
            <div className="color-controls">
              <ColorField label="Primary color" value={draft.primaryColor} onChange={(value) => update('primaryColor', value)} />
              <ColorField label="Accent color" value={draft.secondaryColor} onChange={(value) => update('secondaryColor', value)} />
            </div>
            <div className="theme-preview"><span className="theme-preview-sidebar" style={{ background: draft.primaryColor }}><i /><i /><i /></span><span className="theme-preview-main"><strong>{draft.name || 'Your Institution'}</strong><small>Attendance · People · Reports</small><span className="theme-preview-button" style={{ background: draft.secondaryColor }}>Admin Workspace</span></span></div>
            <p className="theme-accessible"><Palette size={15} /> You can update your theme anytime in Branding &amp; Theme settings.</p>
          </div>
        )
      case 6:
        return (
          <div className="domain-step">
            <div className="domain-icon"><Globe2 size={23} /></div>
            <div className="domain-intro"><h3>Give your institution a home online</h3><p>Use an EduManage subdomain or connect your own domain. You can change this later.</p></div>
            <TextField label="EduManage Subdomain" value={draft.subdomain} placeholder="sunrise-school" suffix=".edumanage.app" onChange={(value) => update('subdomain', value.toLowerCase().replace(/[^a-z0-9-]/g, ''))} />
            <label className="custom-domain-toggle"><input type="checkbox" checked={draft.useCustomDomain} onChange={(event) => update('useCustomDomain', event.target.checked)} /><span><strong>Use a custom domain</strong><small>Connect a domain you already own.</small></span></label>
            {draft.useCustomDomain && <TextField label="Custom domain" value={draft.customDomain} placeholder="attendance.yourschool.edu" error={errors.customDomain} onChange={(value) => update('customDomain', value)} />}
            <div className="domain-secure"><ShieldCheck size={16} /><span>SSL security is included with all EduManage domains.</span></div>
          </div>
        )
      default:
        return (
          <div className="review-step">
            <div className="review-success"><span><Check size={22} /></span><div><h3>Ready to activate</h3><p>Review the key details below before creating your institution.</p></div></div>
            <div className="review-grid">
              <ReviewItem icon={<Building2 size={16} />} label="Institution" value={draft.name || 'Not provided'} subvalue={`${draft.type} · ${draft.code}`} />
              <ReviewItem icon={<MapPin size={16} />} label="Campus location" value={draft.city || 'Not provided'} subvalue={[draft.district, draft.state, draft.country, draft.postalCode].filter(Boolean).join(' · ')} />
              <ReviewItem icon={<UserRound size={16} />} label="Administrator" value={draft.adminName || 'Not provided'} subvalue={`${draft.adminDesignation || 'No designation'} · ${draft.adminEmail || 'No email provided'}`} />
              <ReviewItem icon={<Landmark size={16} />} label="Subscription" value={`${draft.plan} · ${draft.billingCycle}`} subvalue={`${draft.branches.length} configured ${draft.branches.length === 1 ? 'branch' : 'branches'}`} />
              <ReviewItem icon={<Globe2 size={16} />} label="Institution website" value={draft.customDomain || (draft.subdomain ? `${draft.subdomain}.edumanage.app` : 'Not configured')} subvalue={draft.website || 'No public website'} />
            </div>
            <div className="review-branch-list"><strong>Configured branches</strong>{draft.branches.length ? draft.branches.map((branch) => <span key={branch.id}><Building2 size={14} />{branch.name}<small>{branch.code}</small></span>) : <small>No additional branches added.</small>}</div>
            <label className="activate-choice"><input type="checkbox" checked={draft.activateImmediately} onChange={(event) => update('activateImmediately', event.target.checked)} /><span><strong>Activate this institution now</strong><small>The Admin account will receive an activation email after setup.</small></span></label>
          </div>
        )
    }
  }

  return (
    <section className="institution-onboarding">
      <div className="onboarding-page-heading">
        <div><div className="onboarding-breadcrumb"><span>Institutions</span><ChevronRight size={13} /><strong>Create Institution</strong></div><h1>Create Institution</h1><p>Add a new school, college, or coaching centre to your platform.</p></div>
        <div className="onboarding-heading-art"><div className="onboarding-school"><Building2 size={27} /><i /><i /><i /></div><span className="school-cloud cloud-a" /><span className="school-cloud cloud-b" /></div>
        <span className="onboarding-tag"><GraduationCapIcon /> Institution Onboarding</span>
      </div>

      <nav className="onboarding-stepper" aria-label="Institution setup steps">
        {steps.map((label, index) => (
          <button type="button" key={label} className={`onboarding-step ${index === step ? 'current' : ''} ${index < step ? 'complete' : ''}`} onClick={() => { if (index < step) setStep(index) }} disabled={index >= step} aria-current={index === step ? 'step' : undefined}>
            <span className="step-number">{index < step ? <Check size={13} /> : index + 1}</span><span className="step-label">{label}</span>
          </button>
        ))}
      </nav>

      <div className="onboarding-card">
        <header className="onboarding-card-heading"><span className="onboarding-section-icon">{sectionIcon(step)}</span><div><h2>{steps[step]}</h2><p>{stepDescription(step)}</p></div><span className="required-note"><b>*</b> Fields marked with <b>*</b> are required.</span></header>
        <div className="onboarding-card-body">{renderStep()}</div>
        <footer className="onboarding-footer">
          <button type="button" className="onboarding-cancel" onClick={onCancel}>Cancel</button>
          <span className="saved-draft-message">{saved && <><Check size={13} /> Draft saved for this session</>}</span>
          <div className="onboarding-footer-actions"><button type="button" className="onboarding-save" onClick={saveDraft}>Save Draft</button>{step > 0 && <button type="button" className="onboarding-back" onClick={() => setStep((current) => Math.max(current - 1, 0))}><ArrowLeft size={14} /> Back</button>}<button type="button" className="onboarding-next" onClick={goNext}>{step === steps.length - 1 ? 'Create Institution' : `Next: ${steps[step + 1]}`} {step === steps.length - 1 ? <Check size={15} /> : <ArrowRight size={15} />}</button></div>
        </footer>
      </div>
      <p className="onboarding-help"><CircleHelp size={14} /> Need help setting up your institution? <button type="button">Contact platform support</button></p>
    </section>
  )
}

function TextField({ label, value, onChange, required = false, type = 'text', placeholder, error, suffix }: { label: string; value: string; onChange: (value: string) => void; required?: boolean; type?: string; placeholder?: string; error?: string; suffix?: string }) {
  const valid = required && value.trim().length > 0 && !error
  return (
    <label className={`onboarding-field ${error ? 'has-error' : ''}`}>
      <span>{label} {required ? <b className="required-star">*</b> : <b className="optional-label">Optional</b>}</span>
      <div className="onboarding-input-wrap"><input type={type} value={value} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} aria-invalid={Boolean(error)} />{suffix && <span className="input-suffix">{suffix}</span>}{valid && <Check size={14} className="field-valid-icon" />}</div>
      {error && <small className="field-error">{error}</small>}
    </label>
  )
}

function SelectField({ label, value, onChange, options, placeholder, required = false, error }: { label: string; value: string; onChange: (value: string) => void; options: readonly string[]; placeholder?: string; required?: boolean; error?: string }) {
  return (
    <label className={`onboarding-field ${error ? 'has-error' : ''}`}>
      <span>{label} {required ? <b className="required-star">*</b> : <b className="optional-label">Optional</b>}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)} aria-invalid={Boolean(error)}>{placeholder && <option value="">{placeholder}</option>}{options.map((option) => <option key={option} value={option}>{option}</option>)}</select>
      {error && <small className="field-error">{error}</small>}
    </label>
  )
}

function LocationMapPreview({ draft }: { draft: InstitutionOnboardingDraft }) {
  const place = [draft.addressLine1, draft.district, draft.state, draft.country].filter(Boolean).join(', ')
  return (
    <aside className="location-map-card">
      <div className="location-map-heading"><span><MapPin size={20} /></span><div><strong>Select Location on Map</strong><small>Location preview for the institution address.</small></div></div>
      <div className="location-map-search"><Globe2 size={16} /><span>{place || 'Enter an address to preview the location'}</span></div>
      <div className="location-map-illustration" aria-label="Illustrative map preview">
        <span className="map-park park-one" /><span className="map-park park-two" /><i className="map-road road-one" /><i className="map-road road-two" /><i className="map-road road-three" />
        <span className="map-place place-one">City Centre</span><span className="map-place place-two">Main Road</span>
        <span className="map-marker"><MapPin size={22} fill="currentColor" /></span>
      </div>
      <div className="location-map-note"><CircleHelp size={15} /><span>Map search and automatic coordinates require a connected mapping service. Enter coordinates above if you have them.</span></div>
    </aside>
  )
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return <div className="admin-summary-row"><span>{label}</span><strong>{value}</strong></div>
}

function MailIcon() {
  return <Mail size={27} />
}

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <label className="color-field"><span>{label}</span><input type="color" value={value} onChange={(event) => onChange(event.target.value)} /><code>{value.toUpperCase()}</code></label>
}

function ReviewItem({ icon, label, value, subvalue }: { icon: ReactNode; label: string; value: string; subvalue: string }) {
  return <div className="review-item"><span className="review-item-icon">{icon}</span><span><small>{label}</small><strong>{value}</strong><em>{subvalue}</em></span></div>
}

function stepDescription(step: number) {
  return [
    'Enter the basic details of the institution.',
    'Provide the registered address for this campus.',
    'Add any additional branches or campus locations.',
    'Assign the person who will manage this institution.',
    'Choose a subscription plan for your institution.',
    'Customize the colors used across the institution workspace.',
    'Configure an EduManage subdomain or connect a custom domain.',
    'Confirm the details and activate your institution.',
  ][step]
}

function sectionIcon(step: number) {
  const icons = [
    <Building2 key="institution" size={20} />,
    <MapPin key="location" size={20} />,
    <Landmark key="branches" size={20} />,
    <UserRound key="admin" size={20} />,
    <BadgeCheck key="plan" size={20} />,
    <Palette key="branding" size={20} />,
    <Globe2 key="domain" size={20} />,
    <ShieldCheck key="review" size={20} />,
  ]
  return icons[step]
}

function GraduationCapIcon() {
  return <Landmark size={13} />
}
