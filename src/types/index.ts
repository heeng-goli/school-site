export type AdminRole = 'super_admin' | 'accountant' | 'academic_head' | 'editor';

export interface AdminPermissions {
  manage_fees: boolean;
  view_payments: boolean;
  record_payments: boolean;
  manage_admissions: boolean;
  manage_notices: boolean;
  manage_trips: boolean;
  manage_settings: boolean;
  manage_users: boolean;
  view_audit_logs: boolean;
}

export interface AdminUser {
  id: string;
  fullName: string;
  email: string;
  passwordDemo: string;
  role: AdminRole;
  department: string;
  isActive: boolean;
  avatarUrl?: string;
  permissions: AdminPermissions;
  lastLoginAt: string | null;
}

export interface SiteSettings {
  schoolName: string;
  tagline: string;
  academicSession: string;
  affiliationCode: string;
  email: string;
  phone: string;
  address: string;
  tickerText: string;
  paymentMode: 'demo' | 'razorpay_live';
  razorpayKeyId: string;
  lateFeePerMonth: number;
}

export interface FeeStructure {
  id: string;
  gradeGroup: string;
  gradesLabel: string;
  tuitionAnnual: number;
  admissionOneTime: number;
  developmentAnnual: number;
  activityLabAnnual: number;
  transportOptionalAnnual: number;
  dueDateLabel: string;
  highlights: string[];
  isPublished: boolean;
  sortOrder: number;
}

export interface Student {
  id: string;
  admissionNo: string;
  fullName: string;
  parentName: string;
  parentEmail: string;
  parentPhone: string;
  grade: string;
  section: string;
  feeStructureId: string;
  hasTransport: boolean;
  hasMealPlan: boolean;
  totalAnnualFee: number;
  paidAmount: number;
  feeStatus: 'paid' | 'partial' | 'pending';
}

export type PaymentMethod =
  | 'razorpay_upi'
  | 'razorpay_card'
  | 'razorpay_netbanking'
  | 'razorpay_demo'
  | 'cash'
  | 'bank_transfer';

export interface FeePayment {
  id: string;
  receiptNo: string;
  studentId: string;
  admissionNo: string;
  studentName: string;
  grade: string;
  periodLabel: string;
  baseAmount: number;
  addonsAmount: number;
  lateFee: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  status: 'paid' | 'pending' | 'failed' | 'refunded';
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  paidAt: string;
}

export interface AdmissionInquiry {
  id: string;
  studentName: string;
  parentName: string;
  email: string;
  phone: string;
  applyingGrade: string;
  message: string;
  status: 'new' | 'contacted' | 'scheduled' | 'approved' | 'declined';
  createdAt: string;
}

export interface Notice {
  id: string;
  title: string;
  category: 'Notice' | 'Event' | 'Circular' | 'Holiday' | 'Achievement';
  summary: string;
  eventDate: string;
  isPinned: boolean;
  isPublished: boolean;
}

export type TripCategory = 'Day Excursion' | 'Heritage Tour' | 'Science & Space' | 'Nature Camp';

export interface SchoolTrip {
  id: string;
  title: string;
  destination: string;
  category: TripCategory;
  dateLabel: string;
  duration: string;
  eligibleGrades: string;
  feePerStudent: number;
  seatsLeft: number;
  totalSeats: number;
  description: string;
  highlights: string[];
  accentColor: 'plum' | 'indigo' | 'saffron' | 'mint';
  isPublished: boolean;
}

export interface AuditLog {
  id: string;
  actorEmail: string;
  actorRole: AdminRole;
  action: string;
  target: string;
  details: string;
  createdAt: string;
}

export interface SchoolDatabase {
  settings: SiteSettings;
  adminUsers: AdminUser[];
  feeStructures: FeeStructure[];
  students: Student[];
  payments: FeePayment[];
  inquiries: AdmissionInquiry[];
  notices: Notice[];
  trips: SchoolTrip[];
  auditLogs: AuditLog[];
}
