import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  AdminPermissions,
  AdminRole,
  AdminUser,
  AdmissionInquiry,
  AuditLog,
  FeePayment,
  FeeStructure,
  Notice,
  PaymentMethod,
  SchoolDatabase,
  SchoolTrip,
  SiteSettings,
  Student,
} from '../types';
import { SEED_DATABASE } from '../data/seedData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { generateId, generateReceiptNo } from '../lib/format';

const DB_STORAGE_KEY = 'bloom_field_school_db_v3';
const AUTH_STORAGE_KEY = 'bloom_field_school_session_v3';

interface SchoolContextValue {
  db: SchoolDatabase;
  currentAdmin: AdminUser | null;
  dataMode: 'supabase' | 'local_demo';
  toastMessage: string | null;
  showToast: (msg: string) => void;
  // Auth
  loginAdmin: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logoutAdmin: () => void;
  hasPermission: (key: keyof AdminPermissions) => boolean;
  // Settings
  updateSettings: (partial: Partial<SiteSettings>) => void;
  // Fee structures
  saveFeeStructure: (item: FeeStructure) => void;
  deleteFeeStructure: (id: string) => void;
  // Students & Payments
  addStudent: (student: Omit<Student, 'id' | 'paidAmount' | 'feeStatus'>) => Student;
  recordFeePayment: (payload: {
    studentId: string;
    periodLabel: string;
    baseAmount: number;
    addonsAmount: number;
    lateFee: number;
    paymentMethod: PaymentMethod;
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
    recordedByAdmin?: boolean;
  }) => FeePayment | null;
  // Inquiries
  submitAdmissionInquiry: (payload: Omit<AdmissionInquiry, 'id' | 'status' | 'createdAt'>) => void;
  updateInquiryStatus: (id: string, status: AdmissionInquiry['status']) => void;
  // Notices
  saveNotice: (notice: Notice) => void;
  deleteNotice: (id: string) => void;
  // Trips
  saveTrip: (trip: SchoolTrip) => void;
  deleteTrip: (id: string) => void;
  reserveTripSeat: (tripId: string, studentName: string, parentPhone: string) => void;
  // Admin Users & Permissions
  addAdminUser: (payload: {
    fullName: string;
    email: string;
    passwordDemo: string;
    role: AdminRole;
    department: string;
    permissions: AdminPermissions;
  }) => { ok: boolean; error?: string };
  updateAdminUser: (id: string, partial: Partial<AdminUser>) => { ok: boolean; error?: string };
  deleteAdminUser: (id: string) => void;
  // Reset demo data
  resetDemoData: () => void;
}

const SchoolContext = createContext<SchoolContextValue | null>(null);

function loadInitialDb(): SchoolDatabase {
  try {
    const raw = localStorage.getItem(DB_STORAGE_KEY);
    if (!raw) return SEED_DATABASE;
    const parsed = JSON.parse(raw) as SchoolDatabase;
    return {
      ...SEED_DATABASE,
      ...parsed,
      settings: { ...SEED_DATABASE.settings, ...(parsed.settings || {}) },
    };
  } catch {
    return SEED_DATABASE;
  }
}

export const SchoolProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [db, setDb] = useState<SchoolDatabase>(loadInitialDb);
  const [currentAdmin, setCurrentAdmin] = useState<AdminUser | null>(() => {
    try {
      const saved = localStorage.getItem(AUTH_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as AdminUser) : null;
    } catch {
      return null;
    }
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    try {
      localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db));
    } catch {
      // ignore quota errors
    }
  }, [db]);

  useEffect(() => {
    try {
      if (currentAdmin) {
        // Keep fresh permissions if updated
        const latest = db.adminUsers.find((u) => u.id === currentAdmin.id);
        if (latest) {
          localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(latest));
        } else {
          localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(currentAdmin));
        }
      } else {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch {
      // ignore
    }
  }, [currentAdmin, db.adminUsers]);

  // Keep currentAdmin permissions synced with db.adminUsers
  const activeAdmin = currentAdmin
    ? db.adminUsers.find((u) => u.id === currentAdmin.id) ?? currentAdmin
    : null;

  const appendAuditLog = useCallback(
    (prev: SchoolDatabase, action: string, target: string, details: string): AuditLog[] => {
      const log: AuditLog = {
        id: generateId('log'),
        actorEmail: activeAdmin?.email ?? 'student-portal@public',
        actorRole: activeAdmin?.role ?? 'editor',
        action,
        target,
        details,
        createdAt: new Date().toISOString(),
      };
      return [log, ...prev.auditLogs].slice(0, 60);
    },
    [activeAdmin]
  );

  // Optionally sync published records from Supabase if configured
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    (async () => {
      try {
        const [{ data: fees }, { data: notices }] = await Promise.all([
          supabase.from('fee_structures').select('*').order('sort_order'),
          supabase.from('notices').select('*').order('event_date', { ascending: false }),
        ]);
        if (fees && fees.length > 0) {
          setDb((prev) => ({
            ...prev,
            feeStructures: fees.map((f: Record<string, unknown>) => ({
              id: String(f.id),
              gradeGroup: String(f.grade_group),
              gradesLabel: String(f.grades_label),
              tuitionAnnual: Number(f.tuition_annual),
              admissionOneTime: Number(f.admission_one_time),
              developmentAnnual: Number(f.development_annual),
              activityLabAnnual: Number(f.activity_lab_annual),
              transportOptionalAnnual: Number(f.transport_optional_annual),
              dueDateLabel: String(f.due_date_label),
              highlights: Array.isArray(f.highlights) ? (f.highlights as string[]) : [],
              isPublished: Boolean(f.is_published),
              sortOrder: Number(f.sort_order),
            })),
          }));
        }
        if (notices && notices.length > 0) {
          setDb((prev) => ({
            ...prev,
            notices: notices.map((n: Record<string, unknown>) => ({
              id: String(n.id),
              title: String(n.title),
              category: n.category as Notice['category'],
              summary: String(n.summary),
              eventDate: String(n.event_date),
              isPinned: Boolean(n.is_pinned),
              isPublished: Boolean(n.is_published),
            })),
          }));
        }
      } catch {
        // Fallback silently to local demo seed
      }
    })();
  }, []);

  const loginAdmin = async (email: string, password: string) => {
    const normalizedEmail = email.trim().toLowerCase();

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });
      if (error || !data.user) {
        return { ok: false, error: error?.message ?? 'Invalid credentials' };
      }
      const role = (data.user.app_metadata?.role as AdminRole) || 'editor';
      const mappedAdmin: AdminUser = {
        id: data.user.id,
        fullName: data.user.user_metadata?.full_name || normalizedEmail.split('@')[0],
        email: normalizedEmail,
        passwordDemo: '',
        role,
        department: 'Administration',
        isActive: true,
        permissions: {
          manage_fees: role === 'super_admin' || role === 'accountant',
          view_payments: true,
          record_payments: role === 'super_admin' || role === 'accountant',
          manage_admissions: role === 'super_admin' || role === 'academic_head' || role === 'editor',
          manage_notices: role === 'super_admin' || role === 'academic_head' || role === 'editor',
          manage_trips: role === 'super_admin' || role === 'academic_head' || role === 'editor',
          manage_settings: role === 'super_admin',
          manage_users: role === 'super_admin',
          view_audit_logs: role === 'super_admin',
        },
        lastLoginAt: new Date().toISOString(),
      };
      setCurrentAdmin(mappedAdmin);
      showToast(`Welcome back, ${mappedAdmin.fullName}`);
      return { ok: true };
    }

    const found = db.adminUsers.find(
      (u) => u.email.toLowerCase() === normalizedEmail && u.passwordDemo === password
    );
    if (!found) {
      return { ok: false, error: 'Invalid email or password. Use the demo credentials shown below.' };
    }
    if (!found.isActive) {
      return { ok: false, error: 'This admin account is currently suspended by Super Admin.' };
    }

    const updatedUser: AdminUser = { ...found, lastLoginAt: new Date().toISOString() };
    setDb((prev) => ({
      ...prev,
      adminUsers: prev.adminUsers.map((u) => (u.id === found.id ? updatedUser : u)),
      auditLogs: [
        {
          id: generateId('log'),
          actorEmail: found.email,
          actorRole: found.role,
          action: 'Admin Signed In',
          target: 'Admin Console',
          details: `${found.fullName} signed in successfully.`,
          createdAt: new Date().toISOString(),
        },
        ...prev.auditLogs,
      ].slice(0, 60),
    }));
    setCurrentAdmin(updatedUser);
    showToast(`Welcome back, ${updatedUser.fullName}`);
    return { ok: true };
  };

  const logoutAdmin = () => {
    if (isSupabaseConfigured && supabase) {
      supabase.auth.signOut().catch(() => undefined);
    }
    setCurrentAdmin(null);
    showToast('Signed out from Admin Console.');
  };

  const hasPermission = (key: keyof AdminPermissions) => {
    if (!activeAdmin) return false;
    if (activeAdmin.role === 'super_admin') return true;
    return Boolean(activeAdmin.permissions[key]);
  };

  const updateSettings = (partial: Partial<SiteSettings>) => {
    setDb((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...partial },
      auditLogs: appendAuditLog(
        prev,
        'Updated Site Settings',
        'Global Configuration',
        `Updated fields: ${Object.keys(partial).join(', ')}`
      ),
    }));
    showToast('School settings saved and published live.');
  };

  const saveFeeStructure = (item: FeeStructure) => {
    setDb((prev) => {
      const exists = prev.feeStructures.some((f) => f.id === item.id);
      const next = exists
        ? prev.feeStructures.map((f) => (f.id === item.id ? item : f))
        : [...prev.feeStructures, item];
      return {
        ...prev,
        feeStructures: next.sort((a, b) => a.sortOrder - b.sortOrder),
        auditLogs: appendAuditLog(
          prev,
          exists ? 'Updated Fee Tier' : 'Added Fee Tier',
          `${item.gradeGroup} (${item.gradesLabel})`,
          `Tuition: ₹${item.tuitionAnnual.toLocaleString('en-IN')}/yr`
        ),
      };
    });
    showToast('Fee structure updated on public website.');
  };

  const deleteFeeStructure = (id: string) => {
    setDb((prev) => {
      const target = prev.feeStructures.find((f) => f.id === id);
      return {
        ...prev,
        feeStructures: prev.feeStructures.filter((f) => f.id !== id),
        auditLogs: appendAuditLog(
          prev,
          'Deleted Fee Tier',
          target?.gradeGroup ?? id,
          'Removed fee structure tier from directory.'
        ),
      };
    });
    showToast('Fee tier removed.');
  };

  const addStudent = (payload: Omit<Student, 'id' | 'paidAmount' | 'feeStatus'>) => {
    const newStudent: Student = {
      ...payload,
      id: generateId('stu'),
      paidAmount: 0,
      feeStatus: 'pending',
    };
    setDb((prev) => ({
      ...prev,
      students: [newStudent, ...prev.students],
      auditLogs: appendAuditLog(
        prev,
        'Enrolled Student',
        `${newStudent.admissionNo} (${newStudent.fullName})`,
        `Grade ${newStudent.grade}, Total Annual Fee ₹${newStudent.totalAnnualFee.toLocaleString('en-IN')}`
      ),
    }));
    showToast(`Added student ${newStudent.fullName}.`);
    return newStudent;
  };

  const recordFeePayment: SchoolContextValue['recordFeePayment'] = (payload) => {
    const student = db.students.find((s) => s.id === payload.studentId);
    if (!student) return null;

    const totalAmount = payload.baseAmount + payload.addonsAmount + payload.lateFee;
    const payment: FeePayment = {
      id: generateId('pay'),
      receiptNo: generateReceiptNo(),
      studentId: student.id,
      admissionNo: student.admissionNo,
      studentName: student.fullName,
      grade: student.grade,
      periodLabel: payload.periodLabel,
      baseAmount: payload.baseAmount,
      addonsAmount: payload.addonsAmount,
      lateFee: payload.lateFee,
      totalAmount,
      paymentMethod: payload.paymentMethod,
      status: 'paid',
      razorpayOrderId: payload.razorpayOrderId,
      razorpayPaymentId: payload.razorpayPaymentId,
      paidAt: new Date().toISOString(),
    };

    setDb((prev) => {
      const updatedStudents = prev.students.map((s) => {
        if (s.id !== student.id) return s;
        const nextPaid = Math.min(s.totalAnnualFee, s.paidAmount + payload.baseAmount + payload.addonsAmount);
        const feeStatus: Student['feeStatus'] =
          nextPaid >= s.totalAnnualFee ? 'paid' : nextPaid > 0 ? 'partial' : 'pending';
        return { ...s, paidAmount: nextPaid, feeStatus };
      });

      return {
        ...prev,
        students: updatedStudents,
        payments: [payment, ...prev.payments],
        auditLogs: [
          {
            id: generateId('log'),
            actorEmail: payload.recordedByAdmin
              ? activeAdmin?.email ?? 'admin@bloomacademy.edu.in'
              : student.parentEmail,
            actorRole: payload.recordedByAdmin ? activeAdmin?.role ?? 'accountant' : 'editor',
            action: payload.recordedByAdmin ? 'Recorded Manual Payment' : 'Online Fee Payment',
            target: `${student.admissionNo} (${student.fullName})`,
            details: `Receipt ${payment.receiptNo} for ₹${totalAmount.toLocaleString('en-IN')} (${payload.periodLabel}).`,
            createdAt: new Date().toISOString(),
          },
          ...prev.auditLogs,
        ].slice(0, 60),
      };
    });

    showToast(`Payment confirmed! Receipt ${payment.receiptNo} generated.`);
    return payment;
  };

  const submitAdmissionInquiry: SchoolContextValue['submitAdmissionInquiry'] = (payload) => {
    const inquiry: AdmissionInquiry = {
      ...payload,
      id: generateId('inq'),
      status: 'new',
      createdAt: new Date().toISOString(),
    };
    setDb((prev) => ({
      ...prev,
      inquiries: [inquiry, ...prev.inquiries],
    }));
    showToast('Admission inquiry submitted! Our counselor will reach out shortly.');
  };

  const updateInquiryStatus = (id: string, status: AdmissionInquiry['status']) => {
    setDb((prev) => {
      const target = prev.inquiries.find((i) => i.id === id);
      return {
        ...prev,
        inquiries: prev.inquiries.map((i) => (i.id === id ? { ...i, status } : i)),
        auditLogs: appendAuditLog(
          prev,
          'Updated Inquiry Status',
          target?.studentName ?? id,
          `Changed status to "${status}".`
        ),
      };
    });
    showToast(`Inquiry marked as ${status}.`);
  };

  const saveNotice = (notice: Notice) => {
    setDb((prev) => {
      const exists = prev.notices.some((n) => n.id === notice.id);
      const next = exists
        ? prev.notices.map((n) => (n.id === notice.id ? notice : n))
        : [notice, ...prev.notices];
      return {
        ...prev,
        notices: next,
        auditLogs: appendAuditLog(
          prev,
          exists ? 'Updated Notice' : 'Published Notice',
          notice.title,
          `Category: ${notice.category}`
        ),
      };
    });
    showToast('Notice board updated.');
  };

  const deleteNotice = (id: string) => {
    setDb((prev) => {
      const target = prev.notices.find((n) => n.id === id);
      return {
        ...prev,
        notices: prev.notices.filter((n) => n.id !== id),
        auditLogs: appendAuditLog(prev, 'Deleted Notice', target?.title ?? id, 'Removed from website.'),
      };
    });
    showToast('Notice deleted.');
  };

  const saveTrip = (trip: SchoolTrip) => {
    setDb((prev) => {
      const exists = prev.trips.some((t) => t.id === trip.id);
      const next = exists
        ? prev.trips.map((t) => (t.id === trip.id ? trip : t))
        : [trip, ...prev.trips];
      return {
        ...prev,
        trips: next,
        auditLogs: appendAuditLog(
          prev,
          exists ? 'Updated School Trip' : 'Added School Trip',
          trip.title,
          `${trip.destination} • ₹${trip.feePerStudent.toLocaleString('en-IN')}`
        ),
      };
    });
    showToast('Trips & Tours updated live on website.');
  };

  const deleteTrip = (id: string) => {
    setDb((prev) => {
      const target = prev.trips.find((t) => t.id === id);
      return {
        ...prev,
        trips: prev.trips.filter((t) => t.id !== id),
        auditLogs: appendAuditLog(prev, 'Deleted Trip', target?.title ?? id, 'Removed tour listing.'),
      };
    });
    showToast('Trip removed.');
  };

  const reserveTripSeat = (tripId: string, studentName: string, parentPhone: string) => {
    setDb((prev) => {
      const target = prev.trips.find((t) => t.id === tripId);
      if (!target) return prev;
      const updatedTrips = prev.trips.map((t) =>
        t.id === tripId ? { ...t, seatsLeft: Math.max(0, t.seatsLeft - 1) } : t
      );
      const inquiry: AdmissionInquiry = {
        id: generateId('inq'),
        studentName,
        parentName: 'Trip Registration',
        email: 'trip-desk@bloomfield.edu.in',
        phone: parentPhone,
        applyingGrade: target.eligibleGrades,
        message: `Seat interest for trip: ${target.title} (${target.dateLabel})`,
        status: 'new',
        createdAt: new Date().toISOString(),
      };
      return {
        ...prev,
        trips: updatedTrips,
        inquiries: [inquiry, ...prev.inquiries],
        auditLogs: appendAuditLog(
          prev,
          'Trip Seat Reserved',
          target.title,
          `${studentName} (${parentPhone}) requested a seat.`
        ),
      };
    });
    showToast('Trip seat reserved! Details shared with the school tour desk.');
  };

  const addAdminUser: SchoolContextValue['addAdminUser'] = (payload) => {
    if (db.adminUsers.some((u) => u.email.toLowerCase() === payload.email.toLowerCase())) {
      return { ok: false, error: 'An admin account with this email already exists.' };
    }
    const newUser: AdminUser = {
      id: generateId('adm'),
      fullName: payload.fullName,
      email: payload.email.trim().toLowerCase(),
      passwordDemo: payload.passwordDemo || 'bloom123',
      role: payload.role,
      department: payload.department,
      isActive: true,
      permissions: payload.permissions,
      lastLoginAt: null,
    };
    setDb((prev) => ({
      ...prev,
      adminUsers: [...prev.adminUsers, newUser],
      auditLogs: appendAuditLog(
        prev,
        'Created Admin Role',
        `${newUser.fullName} (${newUser.role})`,
        `Granted access for ${newUser.email}.`
      ),
    }));
    showToast(`Added ${newUser.fullName} to admin team.`);
    return { ok: true };
  };

  const updateAdminUser: SchoolContextValue['updateAdminUser'] = (id, partial) => {
    const normalizedEmail = partial.email?.trim().toLowerCase();
    if (normalizedEmail) {
      const duplicate = db.adminUsers.some(
        (u) => u.id !== id && u.email.toLowerCase() === normalizedEmail
      );
      if (duplicate) {
        showToast('That email address is already assigned to another admin account.');
        return { ok: false, error: 'That email address is already assigned to another account.' };
      }
    }

    const sanitized: Partial<AdminUser> = {
      ...partial,
      ...(partial.fullName !== undefined ? { fullName: partial.fullName.trim() } : {}),
      ...(normalizedEmail !== undefined ? { email: normalizedEmail } : {}),
      ...(partial.department !== undefined ? { department: partial.department.trim() } : {}),
    };

    setDb((prev) => {
      const target = prev.adminUsers.find((u) => u.id === id);
      const changedKeys = Object.keys(sanitized).filter((k) => k !== 'avatarUrl');
      const details =
        sanitized.fullName || sanitized.email || sanitized.department
          ? `Updated ${changedKeys.join(', ')} for ${sanitized.fullName || target?.fullName || id}.`
          : 'Modified role, status, photo, or granular permissions.';
      return {
        ...prev,
        adminUsers: prev.adminUsers.map((u) => (u.id === id ? { ...u, ...sanitized } : u)),
        auditLogs: appendAuditLog(
          prev,
          'Updated Admin Profile / Access',
          sanitized.fullName || target?.fullName || id,
          details
        ),
      };
    });

    if (currentAdmin?.id === id) {
      setCurrentAdmin((prev) => (prev ? { ...prev, ...sanitized } : prev));
    }

    showToast('Account details updated successfully.');
    return { ok: true };
  };

  const deleteAdminUser = (id: string) => {
    if (activeAdmin?.id === id) {
      showToast('You cannot delete your own active admin account.');
      return;
    }
    setDb((prev) => {
      const target = prev.adminUsers.find((u) => u.id === id);
      return {
        ...prev,
        adminUsers: prev.adminUsers.filter((u) => u.id !== id),
        auditLogs: appendAuditLog(prev, 'Removed Admin Account', target?.email ?? id, 'Revoked portal access.'),
      };
    });
    showToast('Admin account removed.');
  };

  const resetDemoData = () => {
    setDb(SEED_DATABASE);
    showToast('Demo data restored to defaults.');
  };

  return (
    <SchoolContext.Provider
      value={{
        db,
        currentAdmin: activeAdmin,
        dataMode: isSupabaseConfigured ? 'supabase' : 'local_demo',
        toastMessage,
        showToast,
        loginAdmin,
        logoutAdmin,
        hasPermission,
        updateSettings,
        saveFeeStructure,
        deleteFeeStructure,
        addStudent,
        recordFeePayment,
        submitAdmissionInquiry,
        updateInquiryStatus,
        saveNotice,
        deleteNotice,
        saveTrip,
        deleteTrip,
        reserveTripSeat,
        addAdminUser,
        updateAdminUser,
        deleteAdminUser,
        resetDemoData,
      }}
    >
      {children}
    </SchoolContext.Provider>
  );
};

export function useSchool() {
  const ctx = useContext(SchoolContext);
  if (!ctx) throw new Error('useSchool must be used inside SchoolProvider');
  return ctx;
}
