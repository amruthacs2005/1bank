export type ApplicationStatus =
  | 'Draft'
  | 'Submitted'
  | 'Under Review'
  | 'Documents Required'
  | 'Approved'
  | 'Rejected'
  | 'Disbursed'
  | 'Cancelled';

export type AdminRole = 'super_admin' | 'admin' | 'staff';

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  mobile?: string;
  dob?: string;
  gender?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  employmentType?: string;
  monthlyIncome?: number;
  status: 'active' | 'deactivated';
  profileCompletion: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AdminMember {
  uid: string;
  email: string;
  name: string;
  role: AdminRole;
  isActive: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LoanCategory {
  id: string;
  slug: string;
  name: string;
  shortDesc: string;
  description: string;
  indicativeRateMin: number;
  indicativeRateMax: number;
  amountMin: number;
  amountMax: number;
  tenureMinMonths: number;
  tenureMaxMonths: number;
  processingFeeDesc: string;
  benefits: string[];
  eligibilityCriteria: string[];
  requiredDocuments: string[];
  faqs: { q: string; a: string }[];
  isActive: boolean;
  sortOrder: number;
}

export interface LenderPartner {
  id: string;
  name: string;
  code: string;
  lenderType: string;
  isSamplePartner: boolean;
  rating: number;
  avgDisbursalDays: number;
  isActive: boolean;
}

export interface LoanProduct {
  id: string;
  categorySlug: string;
  lenderId: string;
  lenderName: string;
  title: string;
  interestRateMin: number;
  interestRateMax: number;
  processingFeePct: number;
  minAmount: number;
  maxAmount: number;
  minTenureMonths: number;
  maxTenureMonths: number;
  minIncome: number;
  minCreditScore: number;
  isSampleOffer: boolean;
  isActive: boolean;
  features: string[];
}

export interface LoanApplication {
  id: string;
  referenceNumber: string;
  userId: string;
  applicantName: string;
  applicantEmail: string;
  applicantMobile: string;
  dob?: string;
  gender?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  employmentType?: string;
  employerName?: string;
  employmentDurationMonths?: number;
  monthlyIncome?: number;
  otherIncome?: number;
  existingEmis?: number;
  loanType: string;
  productId?: string;
  requestedAmount: number;
  preferredTenureMonths: number;
  loanPurpose?: string;
  status: ApplicationStatus;
  adminComment?: string;
  rejectionReason?: string;
  isDemoMode: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StatusHistoryEntry {
  id: string;
  applicationId: string;
  userId: string;
  fromStatus: string;
  toStatus: string;
  note?: string;
  changedByUid: string;
  changedByRole: 'customer' | 'staff' | 'admin' | 'super_admin';
  createdAt?: unknown;
}

export interface ApplicationDocument {
  id: string;
  applicationId: string;
  userId: string;
  docType: string;
  fileName: string;
  fileSizeBytes: number;
  mimeType: string;
  verificationStatus: 'Pending' | 'Verified' | 'Reupload Required';
  reviewerNote?: string;
  isDemoData: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface EligibilityCheckRecord {
  id: string;
  userId: string;
  fullName: string;
  dob?: string;
  employmentType: string;
  monthlyIncome: number;
  existingEmis: number;
  city?: string;
  loanType: string;
  requestedAmount: number;
  preferredTenureMonths: number;
  eligibleAmount: number;
  estimatedEmi: number;
  indicativeRate: number;
  statusLabel: string;
  createdAt?: unknown;
}

export interface EmiCalculationRecord {
  id: string;
  userId: string;
  loanType: string;
  principal: number;
  annualRate: number;
  tenureMonths: number;
  monthlyEmi: number;
  totalInterest: number;
  totalPayment: number;
  createdAt?: unknown;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  category: string;
  isRead: boolean;
  relatedAppId?: string;
  createdAt?: unknown;
}

export interface SupportTicket {
  id: string;
  userId: string;
  name: string;
  email: string;
  subject: string;
  category: string;
  message: string;
  status: 'Open' | 'In Progress' | 'Resolved';
  adminReply?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FinancialArticle {
  id: string;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  content: string;
  readTimeMinutes: number;
  imageUrl?: string;
  authorName: string;
  isPublished: boolean;
  publishedAt?: unknown;
  updatedAt?: unknown;
}

export interface CreditScoreRequest {
  id: string;
  userId: string;
  demoScore: number;
  scoreBand: string;
  isDemoEstimate: boolean;
  createdAt?: unknown;
}

export interface AdminAuditLog {
  id: string;
  adminUid: string;
  adminEmail: string;
  action: string;
  targetCollection: string;
  targetId: string;
  details: string;
  createdAt?: unknown;
}

export interface PlatformSettings {
  maxFoirPct: number;
  minMonthlyIncome: number;
  demoModeEnabled: boolean;
  updatedBy?: string;
  updatedAt?: unknown;
}
