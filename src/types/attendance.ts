export type InstitutionType =
  | 'School'
  | 'College'
  | 'University'
  | 'Coaching Centre'
  | 'Training Institute'
  | 'Preschool'
  | 'Other'
export type MemberRole = 'Admin' | 'Teacher' | 'Parent' | 'Staff'
export type Page = 'overview' | 'institutions' | 'create-institution' | 'people' | 'attendance'

export type InstitutionBranch = {
  id: string
  name: string
  code: string
  address: string
  contact: string
  administrator: string
  status: 'Active'
}

export type InstitutionOnboardingDraft = {
  name: string
  code: string
  type: InstitutionType
  registrationNumber: string
  affiliation: string
  establishedYear: string
  officialEmail: string
  mobile: string
  website: string
  description: string
  logoName: string
  addressLine1: string
  addressLine2: string
  district: string
  city: string
  state: string
  postalCode: string
  country: string
  timeZone: string
  latitude: string
  longitude: string
  branches: InstitutionBranch[]
  multipleBranches: boolean
  adminName: string
  adminDesignation: string
  adminEmail: string
  adminPhone: string
  adminUsername: string
  adminRole: 'Institution Owner' | 'Admin'
  adminPhotoName: string
  sendInvitation: boolean
  enableTwoFactor: boolean
  sendWelcomeEmail: boolean
  plan: 'Starter' | 'Professional' | 'Enterprise'
  billingCycle: 'Monthly' | 'Yearly'
  primaryColor: string
  secondaryColor: string
  subdomain: string
  customDomain: string
  useCustomDomain: boolean
  activateImmediately: boolean
}

export type Institution = {
  id: string
  name: string
  type: InstitutionType
  city: string
  adminName: string
  adminEmail: string
  students: number
  staff: number
  attendance: number
  status?: 'Active' | 'Trial' | 'Expiring' | 'Inactive'
  createdAt?: string
  renewalDate?: string
  code?: string
  registrationNumber?: string
  affiliation?: string
  establishedYear?: string
  officialEmail?: string
  mobile?: string
  website?: string
  description?: string
  logoName?: string
  addressLine1?: string
  addressLine2?: string
  district?: string
  state?: string
  postalCode?: string
  country?: string
  timeZone?: string
  latitude?: string
  longitude?: string
  branches?: InstitutionBranch[]
  adminDesignation?: string
  adminUsername?: string
  adminRole?: InstitutionOnboardingDraft['adminRole']
  plan?: InstitutionOnboardingDraft['plan']
  primaryColor?: string
  subdomain?: string
  customDomain?: string
}

export type Member = {
  id: string
  institutionId: string
  name: string
  email: string
  role: MemberRole
  status: 'Active' | 'Invited'
}

export type AttendanceRecord = {
  initials: string
  name: string
  group: string
  time: string
  status: 'Present' | 'Absent'
}
