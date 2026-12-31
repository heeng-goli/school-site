import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  IndianRupee,
  Users,
  ClipboardList,
  Bell,
  ShieldCheck,
  Settings,
  History,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Plus,
  Trash2,
  Pin,
  Receipt,
  RotateCcw,
  Save,
  Database,
  CreditCard,
  Compass,
  Camera,
  Upload,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { useSchool } from '../../context/SchoolContext';
import { AdminLoginView } from './AdminLoginView';
import { AdminFeeManager } from './AdminFeeManager';
import { AdminPermissionsManager } from './AdminPermissionsManager';
import { AdminAvatar, resizeImageFileToDataUrl } from './AdminAvatar';
import { ReceiptModal } from '../ReceiptModal';
import { AdmissionInquiry, FeePayment, Notice, SchoolTrip, TripCategory } from '../../types';
import { formatDate, formatINR, generateId, paymentMethodLabel, roleLabel } from '../../lib/format';

type AdminTab =
  | 'overview'
  | 'fees'
  | 'payments'
  | 'admissions'
  | 'trips'
  | 'notices'
  | 'permissions'
  | 'settings'
  | 'audit';

export const AdminDashboardPage: React.FC = () => {
  const {
    db,
    currentAdmin,
    logoutAdmin,
    hasPermission,
    dataMode,
    addStudent,
    recordFeePayment,
    updateInquiryStatus,
    saveNotice,
    deleteNotice,
    saveTrip,
    deleteTrip,
    updateAdminUser,
    updateSettings,
    resetDemoData,
    showToast,
  } = useSchool();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeReceipt, setActiveReceipt] = useState<FeePayment | null>(null);

  // Student enroll modal state
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [stuName, setStuName] = useState('');
  const [stuParent, setStuParent] = useState('');
  const [stuPhone, setStuPhone] = useState('');
  const [stuGrade, setStuGrade] = useState('Class I');

  // Notice composer state
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeCat, setNoticeCat] = useState<Notice['category']>('Event');
  const [noticeDate, setNoticeDate] = useState('2027-02-15');
  const [noticeSummary, setNoticeSummary] = useState('');
  const [noticePinned, setNoticePinned] = useState(false);

  // Trip composer state
  const [tripTitle, setTripTitle] = useState('');
  const [tripDest, setTripDest] = useState('');
  const [tripCat, setTripCat] = useState<TripCategory>('Day Excursion');
  const [tripDate, setTripDate] = useState('15 Mar 2027');
  const [tripGrades, setTripGrades] = useState('Classes I – V');
  const [tripFee, setTripFee] = useState(1200);
  const [tripSeats, setTripSeats] = useState(40);
  const [tripDesc, setTripDesc] = useState('');

  // Settings form
  const [settingsDraft, setSettingsDraft] = useState(db.settings);

  // Logged-in Super Admin profile editor
  const [profileName, setProfileName] = useState(currentAdmin?.fullName ?? '');
  const [profileEmail, setProfileEmail] = useState(currentAdmin?.email ?? '');
  const [profileDept, setProfileDept] = useState(currentAdmin?.department ?? '');
  const [profileError, setProfileError] = useState<string | null>(null);

  const navItems: { id: AdminTab; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'fees', label: 'Fee Structure', icon: IndianRupee },
    { id: 'payments', label: 'Students & Fees', icon: Users, badge: db.students.length },
    {
      id: 'admissions',
      label: 'Admissions',
      icon: ClipboardList,
      badge: db.inquiries.filter((i) => i.status === 'new').length || undefined,
    },
    { id: 'trips', label: 'Tours & Trips', icon: Compass, badge: db.trips.length },
    { id: 'notices', label: 'Notices & Events', icon: Bell },
    { id: 'permissions', label: 'Roles & Access', icon: ShieldCheck },
    { id: 'settings', label: 'Profile & Settings', icon: Settings },
    { id: 'audit', label: 'Audit Logs', icon: History },
  ];

  const stats = useMemo(() => {
    const totalCollected = db.students.reduce((sum, s) => sum + s.paidAmount, 0);
    const totalExpected = db.students.reduce((sum, s) => sum + s.totalAnnualFee, 0);
    const pendingDues = Math.max(totalExpected - totalCollected, 0);
    const collectionRate = totalExpected ? Math.round((totalCollected / totalExpected) * 100) : 0;
    return { totalCollected, totalExpected, pendingDues, collectionRate };
  }, [db.students]);

  const chartData = useMemo(
    () =>
      db.students.map((s) => ({
        name: s.fullName.split(' ')[0],
        Paid: s.paidAmount,
        Pending: Math.max(s.totalAnnualFee - s.paidAmount, 0),
      })),
    [db.students]
  );

  if (!currentAdmin) {
    return <AdminLoginView />;
  }

  const handleCreateStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stuName.trim() || !stuParent.trim()) return;
    const defaultTier = db.feeStructures[1] ?? db.feeStructures[0];
    const totalAnnual =
      (defaultTier?.tuitionAnnual ?? 56000) +
      (defaultTier?.developmentAnnual ?? 8000) +
      (defaultTier?.activityLabAnnual ?? 6000);
    addStudent({
      admissionNo: `BLM-2026-${Math.floor(200 + Math.random() * 799)}`,
      fullName: stuName.trim(),
      parentName: stuParent.trim(),
      parentEmail: `${stuName.trim().toLowerCase().replace(/\s+/g, '.')}@example.com`,
      parentPhone: stuPhone.trim() || '+91 98000 00000',
      grade: stuGrade,
      section: 'A',
      feeStructureId: defaultTier?.id ?? 'fee-2',
      hasTransport: false,
      hasMealPlan: false,
      totalAnnualFee: totalAnnual,
    });
    setStuName('');
    setStuParent('');
    setStuPhone('');
    setShowAddStudent(false);
  };

  const handleAddNotice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeTitle.trim() || !noticeSummary.trim()) return;
    saveNotice({
      id: generateId('not'),
      title: noticeTitle.trim(),
      category: noticeCat,
      eventDate: noticeDate,
      summary: noticeSummary.trim(),
      isPinned: noticePinned,
      isPublished: true,
    });
    setNoticeTitle('');
    setNoticeSummary('');
    setNoticePinned(false);
  };

  const handleManualMarkPaid = (studentId: string, remaining: number) => {
    if (remaining <= 0) return;
    const receipt = recordFeePayment({
      studentId,
      periodLabel: 'Counter Settlement',
      baseAmount: remaining,
      addonsAmount: 0,
      lateFee: 0,
      paymentMethod: 'cash',
      recordedByAdmin: true,
    });
    if (receipt) setActiveReceipt(receipt);
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !currentAdmin) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file (JPG, PNG, or WebP).');
      return;
    }
    try {
      const dataUrl = await resizeImageFileToDataUrl(file, 400);
      updateAdminUser(currentAdmin.id, { avatarUrl: dataUrl });
      showToast('Profile photo updated! It will now appear on Admin Login too.');
    } catch {
      showToast('Could not process that image. Please try another file.');
    } finally {
      e.target.value = '';
    }
  };

  const handleRemoveAvatar = () => {
    if (!currentAdmin) return;
    updateAdminUser(currentAdmin.id, { avatarUrl: undefined });
    showToast('Profile photo removed.');
  };

  const SidebarContent = (
    <div className="flex flex-col h-full bg-[#5B0E42] text-[#F8F5FC] p-5">
      <div className="flex items-center justify-between pb-6 border-b border-white/10">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-white p-1 flex items-center justify-center shrink-0">
            <img
              src="./logo.png"
              alt="Bloom Field Public School logo"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <div className="font-display text-sm font-bold leading-tight truncate">
              {db.settings.schoolName}
            </div>
            <div className="text-[10px] text-[#F59E0B] font-semibold uppercase tracking-wider mt-0.5">
              Admin Console
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg hover:bg-white/10"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 py-5 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setSidebarOpen(false);
                if (item.id === 'settings') {
                  setSettingsDraft(db.settings);
                  setProfileName(currentAdmin.fullName);
                  setProfileEmail(currentAdmin.email);
                  setProfileDept(currentAdmin.department);
                  setProfileError(null);
                }
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                active
                  ? 'bg-[#F59E0B] text-[#5B0E42] font-bold shadow-md'
                  : 'text-[#F7EDF4] hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className="w-4 h-4" />
                {item.label}
              </span>
              {item.badge !== undefined && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    active ? 'bg-[#5B0E42] text-white' : 'bg-white/15 text-white'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Current Admin Footer with Real Photo Upload */}
      <div className="pt-4 border-t border-white/10 space-y-3">
        <div className="bg-white/10 rounded-2xl p-3 flex items-center gap-3">
          <label
            className="relative group cursor-pointer shrink-0"
            title="Click to upload/change your photo"
          >
            <AdminAvatar
              name={currentAdmin.fullName}
              avatarUrl={currentAdmin.avatarUrl}
              size="md"
              className="border-2 border-white/40"
            />
            <span className="absolute inset-0 rounded-2xl bg-black/55 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <Camera className="w-4 h-4 text-white" />
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              className="hidden"
            />
          </label>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold text-white truncate">{currentAdmin.fullName}</div>
            <div className="text-[11px] text-[#F59E0B] font-medium">
              {roleLabel(currentAdmin.role)}
            </div>
            <label className="inline-flex items-center gap-1 text-[10px] text-white/80 hover:text-[#FDE68A] cursor-pointer mt-0.5">
              <Camera className="w-3 h-3" />
              {currentAdmin.avatarUrl ? 'Change Photo' : 'Upload Photo'}
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Live Site
          </Link>
          <button
            type="button"
            onClick={logoutAdmin}
            className="inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[#3B4FC4] hover:bg-[#2F3FA3] text-xs font-semibold text-white cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8F5FC] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-68 shrink-0 sticky top-0 h-screen">{SidebarContent}</aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 h-full shadow-2xl">{SidebarContent}</div>
          <div
            className="flex-1 bg-black/40 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Utility Header */}
        <header className="sticky top-0 z-30 bg-[#F8F5FC]/90 backdrop-blur-md border-b border-[#E6DFEE] px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#E6DFEE] bg-white text-[#5B0E42]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm font-semibold text-[#5B0E42]">
              Session <span className="font-mono">{db.settings.academicSession}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E6DFEE] text-xs font-semibold text-[#5A5266]">
              <Database className="w-3.5 h-3.5 text-[#5B0E42]" />
              {dataMode === 'supabase' ? 'Supabase Live' : 'Local Demo DB'}
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF6E0] text-xs font-semibold text-[#B45309]">
              <CreditCard className="w-3.5 h-3.5" />
              {db.settings.paymentMode === 'razorpay_live' ? 'Razorpay Live' : 'Razorpay Demo'}
            </span>
          </div>
        </header>

        <main className="p-4 sm:p-8 max-w-6xl w-full mx-auto space-y-6">
          {/* OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-3xl font-bold text-[#5B0E42]">
                  Welcome back, {currentAdmin.fullName}
                </h1>
                <p className="text-sm text-[#5A5266]">
                  Here is today’s live snapshot of fees, enrollments, and campus operations.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-[#5B0E42] text-[#F8F5FC] rounded-3xl p-5 shadow-md">
                  <div className="text-xs uppercase tracking-wider text-[#D8A7CB] font-semibold">
                    Fees Collected
                  </div>
                  <div className="font-mono text-2xl font-bold mt-2">
                    {formatINR(stats.totalCollected)}
                  </div>
                  <div className="text-xs text-[#F59E0B] mt-1 font-medium">
                    {stats.collectionRate}% of annual target
                  </div>
                </div>
                <div className="bg-white border border-[#E6DFEE] rounded-3xl p-5">
                  <div className="text-xs uppercase tracking-wider text-[#7A7185] font-semibold">
                    Pending Dues
                  </div>
                  <div className="font-mono text-2xl font-bold text-[#3B4FC4] mt-2">
                    {formatINR(stats.pendingDues)}
                  </div>
                  <div className="text-xs text-[#5A5266] mt-1">
                    Across {db.students.filter((s) => s.feeStatus !== 'paid').length} students
                  </div>
                </div>
                <div className="bg-white border border-[#E6DFEE] rounded-3xl p-5">
                  <div className="text-xs uppercase tracking-wider text-[#7A7185] font-semibold">
                    Enrolled Students
                  </div>
                  <div className="font-mono text-2xl font-bold text-[#5B0E42] mt-2">
                    {db.students.length}
                  </div>
                  <div className="text-xs text-[#5A5266] mt-1">
                    {db.feeStructures.filter((f) => f.isPublished).length} published fee tiers
                  </div>
                </div>
                <div className="bg-white border border-[#E6DFEE] rounded-3xl p-5">
                  <div className="text-xs uppercase tracking-wider text-[#7A7185] font-semibold">
                    Admission Leads
                  </div>
                  <div className="font-mono text-2xl font-bold text-[#5B0E42] mt-2">
                    {db.inquiries.length}
                  </div>
                  <div className="text-xs text-[#3B4FC4] mt-1 font-semibold">
                    {db.inquiries.filter((i) => i.status === 'new').length} awaiting response
                  </div>
                </div>
              </div>

              <div className="grid lg:grid-cols-12 gap-6">
                {/* Fee Collection Chart */}
                <div className="lg:col-span-7 bg-white border border-[#E6DFEE] rounded-3xl p-6">
                  <h3 className="font-display text-xl font-bold text-[#5B0E42] mb-4">
                    Student Fee Status Breakdown
                  </h3>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E6DFEE" />
                        <XAxis dataKey="name" tick={{ fill: '#5A5266', fontSize: 12 }} />
                        <YAxis tick={{ fill: '#5A5266', fontSize: 11 }} />
                        <Tooltip
                          formatter={(val: number) => formatINR(val)}
                          contentStyle={{
                            borderRadius: '14px',
                            border: '1px solid #E6DFEE',
                            fontSize: '12px',
                          }}
                        />
                        <Bar dataKey="Paid" fill="#5B0E42" radius={[6, 6, 0, 0]} />
                        <Bar dataKey="Pending" fill="#3B4FC4" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Recent Activity */}
                <div className="lg:col-span-5 bg-white border border-[#E6DFEE] rounded-3xl p-6 space-y-4">
                  <h3 className="font-display text-xl font-bold text-[#5B0E42]">Recent Activity</h3>
                  <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                    {db.auditLogs.slice(0, 6).map((log) => (
                      <div
                        key={log.id}
                        className="p-3 rounded-2xl bg-[#F8F5FC] border border-[#E6DFEE]"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-[#5B0E42]">{log.action}</span>
                          <span className="text-[10px] text-[#7A7185]">
                            {formatDate(log.createdAt)}
                          </span>
                        </div>
                        <div className="text-xs text-[#5A5266] mt-0.5">{log.target}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* FEE STRUCTURE CMS */}
          {tab === 'fees' && <AdminFeeManager />}

          {/* STUDENTS & PAYMENTS */}
          {tab === 'payments' && (
            <div className="space-y-6">
              {!hasPermission('view_payments') ? (
                <div className="bg-white border border-[#E6DFEE] rounded-3xl p-10 text-center">
                  <h3 className="font-display text-2xl font-bold text-[#5B0E42]">Access Restricted</h3>
                  <p className="text-sm text-[#5A5266] mt-1">
                    Requires <code>view_payments</code> permission.
                  </p>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#5B0E42]">
                        Students & Fee Ledger
                      </h2>
                      <p className="text-sm text-[#5A5266]">
                        Track balances, record cash/bank payments, and download official receipts.
                      </p>
                    </div>
                    {hasPermission('record_payments') && (
                      <button
                        type="button"
                        onClick={() => setShowAddStudent((v) => !v)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#5B0E42] text-white text-sm font-semibold hover:bg-[#7E1B5D] cursor-pointer"
                      >
                        <Plus className="w-4 h-4 text-[#F59E0B]" />
                        Add Student
                      </button>
                    )}
                  </div>

                  {showAddStudent && (
                    <form
                      onSubmit={handleCreateStudent}
                      className="bg-white border border-[#5B0E42]/25 rounded-3xl p-5 grid sm:grid-cols-2 lg:grid-cols-5 gap-3"
                    >
                      <input
                        type="text"
                        required
                        placeholder="Student Name"
                        value={stuName}
                        onChange={(e) => setStuName(e.target.value)}
                        className="px-3.5 py-2 rounded-xl border border-[#D5CADE] text-sm"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Parent Name"
                        value={stuParent}
                        onChange={(e) => setStuParent(e.target.value)}
                        className="px-3.5 py-2 rounded-xl border border-[#D5CADE] text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Phone"
                        value={stuPhone}
                        onChange={(e) => setStuPhone(e.target.value)}
                        className="px-3.5 py-2 rounded-xl border border-[#D5CADE] text-sm"
                      />
                      <select
                        value={stuGrade}
                        onChange={(e) => setStuGrade(e.target.value)}
                        className="px-3.5 py-2 rounded-xl border border-[#D5CADE] text-sm bg-white"
                      >
                        {['Nursery', 'UKG', 'Class I', 'Class V', 'Class VIII', 'Class X', 'Class XII'].map(
                          (g) => (
                            <option key={g}>{g}</option>
                          )
                        )}
                      </select>
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-full bg-[#3B4FC4] text-white text-sm font-semibold cursor-pointer"
                      >
                        Enroll
                      </button>
                    </form>
                  )}

                  {/* Student Balances Table */}
                  <div className="bg-white border border-[#E6DFEE] rounded-3xl overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left min-w-[720px]">
                        <thead>
                          <tr className="bg-[#F1ECF7] text-[11px] uppercase tracking-wider text-[#5A5266]">
                            <th className="py-3.5 px-5 font-bold">Student</th>
                            <th className="py-3.5 px-4 font-bold">Class</th>
                            <th className="py-3.5 px-4 font-bold">Annual Fee</th>
                            <th className="py-3.5 px-4 font-bold">Paid</th>
                            <th className="py-3.5 px-4 font-bold">Status</th>
                            <th className="py-3.5 px-5 font-bold text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E6DFEE] text-sm">
                          {db.students.map((s) => {
                            const remaining = Math.max(s.totalAnnualFee - s.paidAmount, 0);
                            return (
                              <tr key={s.id} className="hover:bg-[#F8F5FC]">
                                <td className="py-3.5 px-5">
                                  <div className="font-bold text-[#5B0E42]">{s.fullName}</div>
                                  <div className="font-mono text-[11px] text-[#7A7185]">
                                    {s.admissionNo}
                                  </div>
                                </td>
                                <td className="py-3.5 px-4 text-[#5A5266]">{s.grade}</td>
                                <td className="py-3.5 px-4 font-mono">
                                  {formatINR(s.totalAnnualFee)}
                                </td>
                                <td className="py-3.5 px-4 font-mono font-semibold text-[#5B0E42]">
                                  {formatINR(s.paidAmount)}
                                </td>
                                <td className="py-3.5 px-4">
                                  <span
                                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                      s.feeStatus === 'paid'
                                        ? 'bg-[#F7EDF4] text-[#5B0E42]'
                                        : s.feeStatus === 'partial'
                                        ? 'bg-[#FEF6E0] text-[#B45309]'
                                        : 'bg-[#EEF1FC] text-[#3B4FC4]'
                                    }`}
                                  >
                                    {s.feeStatus}
                                  </span>
                                </td>
                                <td className="py-3.5 px-5 text-right">
                                  {remaining > 0 && hasPermission('record_payments') ? (
                                    <button
                                      type="button"
                                      onClick={() => handleManualMarkPaid(s.id, remaining)}
                                      className="px-3 py-1.5 rounded-full bg-[#5B0E42] text-white text-xs font-semibold hover:bg-[#7E1B5D] cursor-pointer"
                                    >
                                      Settle {formatINR(remaining)}
                                    </button>
                                  ) : (
                                    <span className="text-xs text-[#7A7185]">Cleared</span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Payments History */}
                  <div className="bg-white border border-[#E6DFEE] rounded-3xl p-6 space-y-4">
                    <h3 className="font-display text-xl font-bold text-[#5B0E42] flex items-center gap-2">
                      <Receipt className="w-5 h-5 text-[#3B4FC4]" />
                      Recent Receipts ({db.payments.length})
                    </h3>
                    <div className="space-y-2.5">
                      {db.payments.map((pay) => (
                        <div
                          key={pay.id}
                          className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#F8F5FC] border border-[#E6DFEE]"
                        >
                          <div>
                            <div className="text-xs font-bold text-[#5B0E42]">
                              {pay.studentName}{' '}
                              <span className="font-mono text-[#3B4FC4] ml-1">{pay.receiptNo}</span>
                            </div>
                            <div className="text-[11px] text-[#5A5266]">
                              {pay.periodLabel} • {paymentMethodLabel(pay.paymentMethod)} •{' '}
                              {formatDate(pay.paidAt)}
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="font-mono font-bold text-sm text-[#5B0E42]">
                              {formatINR(pay.totalAmount)}
                            </span>
                            <button
                              type="button"
                              onClick={() => setActiveReceipt(pay)}
                              className="px-3 py-1 rounded-full bg-white border border-[#D5CADE] text-xs font-semibold text-[#5B0E42] hover:bg-[#F7EDF4] cursor-pointer"
                            >
                              Receipt
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* ADMISSIONS INQUIRIES */}
          {tab === 'admissions' && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#5B0E42]">
                  Admission Inquiries
                </h2>
                <p className="text-sm text-[#5A5266]">
                  Submitted directly from the public Admission Inquiry Form.
                </p>
              </div>

              {!hasPermission('manage_admissions') ? (
                <div className="bg-white border border-[#E6DFEE] rounded-3xl p-10 text-center text-sm text-[#5A5266]">
                  Requires <code>manage_admissions</code> permission.
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-4">
                  {db.inquiries.map((inq) => (
                    <div
                      key={inq.id}
                      className="bg-white border border-[#E6DFEE] rounded-3xl p-5 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-display text-lg font-bold text-[#5B0E42]">
                            {inq.studentName}
                          </div>
                          <div className="text-xs text-[#5A5266]">
                            Parent: {inq.parentName} • Applying for{' '}
                            <strong className="text-[#3B4FC4]">{inq.applyingGrade}</strong>
                          </div>
                        </div>
                        <select
                          value={inq.status}
                          onChange={(e) =>
                            updateInquiryStatus(inq.id, e.target.value as AdmissionInquiry['status'])
                          }
                          className="px-3 py-1 rounded-full bg-[#F8F5FC] border border-[#D5CADE] text-xs font-bold text-[#5B0E42]"
                        >
                          <option value="new">New</option>
                          <option value="contacted">Contacted</option>
                          <option value="scheduled">Tour Scheduled</option>
                          <option value="approved">Approved</option>
                          <option value="declined">Declined</option>
                        </select>
                      </div>
                      <p className="text-xs text-[#5A5266] bg-[#F8F5FC] rounded-xl p-3">
                        {inq.message || 'No additional note provided.'}
                      </p>
                      <div className="text-[11px] text-[#7A7185] flex flex-wrap justify-between gap-2">
                        <span>{inq.phone} • {inq.email}</span>
                        <span>{formatDate(inq.createdAt)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TRIPS & TOURS MANAGER */}
          {tab === 'trips' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#5B0E42]">
                  Tours & Educational Trips
                </h2>
                <p className="text-sm text-[#5A5266]">
                  Publish school excursions, heritage tours, and camps directly to the Trips section.
                </p>
              </div>

              {!hasPermission('manage_trips') ? (
                <div className="bg-white border border-[#E6DFEE] rounded-3xl p-10 text-center text-sm text-[#5A5266]">
                  Requires <code>manage_trips</code> permission.
                </div>
              ) : (
                <>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!tripTitle.trim() || !tripDest.trim()) return;
                      const newTrip: SchoolTrip = {
                        id: generateId('trip'),
                        title: tripTitle.trim(),
                        destination: tripDest.trim(),
                        category: tripCat,
                        dateLabel: tripDate.trim() || 'Upcoming',
                        duration: '1 Day Excursion',
                        eligibleGrades: tripGrades.trim(),
                        feePerStudent: Number(tripFee) || 0,
                        seatsLeft: Number(tripSeats) || 40,
                        totalSeats: Number(tripSeats) || 40,
                        description: tripDesc.trim() || 'Guided educational tour escorted by school faculty.',
                        highlights: ['AC Transport', 'Faculty Escort', 'Lunch Included'],
                        accentColor:
                          tripCat === 'Heritage Tour'
                            ? 'plum'
                            : tripCat === 'Science & Space'
                            ? 'indigo'
                            : tripCat === 'Nature Camp'
                            ? 'mint'
                            : 'saffron',
                        isPublished: true,
                      };
                      saveTrip(newTrip);
                      setTripTitle('');
                      setTripDest('');
                      setTripDesc('');
                    }}
                    className="bg-white border border-[#E6DFEE] rounded-3xl p-6 space-y-4"
                  >
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <input
                        type="text"
                        required
                        placeholder="Trip Title"
                        value={tripTitle}
                        onChange={(e) => setTripTitle(e.target.value)}
                        className="lg:col-span-2 px-4 py-2.5 rounded-xl border border-[#D5CADE] text-sm"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Destination"
                        value={tripDest}
                        onChange={(e) => setTripDest(e.target.value)}
                        className="px-4 py-2.5 rounded-xl border border-[#D5CADE] text-sm"
                      />
                      <select
                        value={tripCat}
                        onChange={(e) => setTripCat(e.target.value as TripCategory)}
                        className="px-4 py-2.5 rounded-xl border border-[#D5CADE] text-sm bg-white"
                      >
                        <option value="Day Excursion">Day Excursion</option>
                        <option value="Science & Space">Science & Space</option>
                        <option value="Heritage Tour">Heritage Tour</option>
                        <option value="Nature Camp">Nature Camp</option>
                      </select>
                      <input
                        type="text"
                        placeholder="Date (e.g. 15 Mar 2027)"
                        value={tripDate}
                        onChange={(e) => setTripDate(e.target.value)}
                        className="px-4 py-2 rounded-xl border border-[#D5CADE] text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Grades (e.g. Classes V–X)"
                        value={tripGrades}
                        onChange={(e) => setTripGrades(e.target.value)}
                        className="px-4 py-2 rounded-xl border border-[#D5CADE] text-sm"
                      />
                      <input
                        type="number"
                        min={0}
                        placeholder="Fee ₹"
                        value={tripFee}
                        onChange={(e) => setTripFee(Number(e.target.value))}
                        className="px-4 py-2 rounded-xl border border-[#D5CADE] text-sm font-mono"
                      />
                      <input
                        type="number"
                        min={1}
                        placeholder="Seats"
                        value={tripSeats}
                        onChange={(e) => setTripSeats(Number(e.target.value))}
                        className="px-4 py-2 rounded-xl border border-[#D5CADE] text-sm font-mono"
                      />
                    </div>
                    <textarea
                      rows={2}
                      placeholder="Short itinerary description..."
                      value={tripDesc}
                      onChange={(e) => setTripDesc(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-[#D5CADE] text-sm resize-none"
                    />
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        className="px-5 py-2.5 rounded-full bg-[#5B0E42] text-white text-sm font-semibold hover:bg-[#7E1B5D] cursor-pointer"
                      >
                        Publish Trip
                      </button>
                    </div>
                  </form>

                  <div className="space-y-3">
                    {db.trips.map((t) => (
                      <div
                        key={t.id}
                        className="bg-white border border-[#E6DFEE] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-full bg-[#EEF1FC] text-[#3B4FC4] text-[10px] font-bold">
                              {t.category}
                            </span>
                            <span className="font-bold text-sm text-[#5B0E42]">{t.title}</span>
                          </div>
                          <div className="text-xs text-[#5A5266] mt-1">
                            {t.destination} • {t.dateLabel} • {t.eligibleGrades} •{' '}
                            <span className="font-mono font-semibold">{formatINR(t.feePerStudent)}</span> •{' '}
                            {t.seatsLeft}/{t.totalSeats} seats left
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteTrip(t.id)}
                          className="p-2 rounded-xl hover:bg-[#EEF1FC] text-[#3B4FC4] cursor-pointer"
                          title="Delete trip"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* NOTICES & EVENTS */}
          {tab === 'notices' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#5B0E42]">
                  Notices & Events Board
                </h2>
                <p className="text-sm text-[#5A5266]">
                  Publish announcements that immediately show on the public website.
                </p>
              </div>

              {!hasPermission('manage_notices') ? (
                <div className="bg-white border border-[#E6DFEE] rounded-3xl p-10 text-center text-sm text-[#5A5266]">
                  Requires <code>manage_notices</code> permission.
                </div>
              ) : (
                <>
                  <form
                    onSubmit={handleAddNotice}
                    className="bg-white border border-[#E6DFEE] rounded-3xl p-6 space-y-4"
                  >
                    <div className="grid sm:grid-cols-3 gap-4">
                      <input
                        type="text"
                        required
                        placeholder="Notice Title"
                        value={noticeTitle}
                        onChange={(e) => setNoticeTitle(e.target.value)}
                        className="sm:col-span-2 px-4 py-2.5 rounded-xl border border-[#D5CADE] text-sm"
                      />
                      <select
                        value={noticeCat}
                        onChange={(e) => setNoticeCat(e.target.value as Notice['category'])}
                        className="px-4 py-2.5 rounded-xl border border-[#D5CADE] text-sm bg-white"
                      >
                        <option value="Event">Event</option>
                        <option value="Notice">Notice</option>
                        <option value="Circular">Circular</option>
                        <option value="Holiday">Holiday</option>
                        <option value="Achievement">Achievement</option>
                      </select>
                    </div>
                    <textarea
                      required
                      rows={2}
                      placeholder="Short summary displayed on the homepage..."
                      value={noticeSummary}
                      onChange={(e) => setNoticeSummary(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-[#D5CADE] text-sm resize-none"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex flex-wrap items-center gap-4">
                        <input
                          type="date"
                          value={noticeDate}
                          onChange={(e) => setNoticeDate(e.target.value)}
                          className="px-3.5 py-2 rounded-xl border border-[#D5CADE] text-sm"
                        />
                        <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#5B0E42] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={noticePinned}
                            onChange={(e) => setNoticePinned(e.target.checked)}
                            className="accent-[#5B0E42]"
                          />
                          Pin to top
                        </label>
                      </div>
                      <button
                        type="submit"
                        className="px-5 py-2.5 rounded-full bg-[#5B0E42] text-white text-sm font-semibold hover:bg-[#7E1B5D] cursor-pointer"
                      >
                        Publish Notice
                      </button>
                    </div>
                  </form>

                  <div className="space-y-3">
                    {db.notices.map((n) => (
                      <div
                        key={n.id}
                        className="bg-white border border-[#E6DFEE] rounded-2xl p-4 flex items-center justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-full bg-[#FEF6E0] text-[#B45309] text-[10px] font-bold">
                              {n.category}
                            </span>
                            {n.isPinned && <Pin className="w-3.5 h-3.5 text-[#3B4FC4]" />}
                            <span className="font-bold text-sm text-[#5B0E42]">{n.title}</span>
                          </div>
                          <div className="text-xs text-[#5A5266] mt-1">
                            {n.summary} ({formatDate(n.eventDate)})
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteNotice(n.id)}
                          className="p-2 rounded-xl hover:bg-[#EEF1FC] text-[#3B4FC4] cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* ROLES & PERMISSIONS */}
          {tab === 'permissions' && <AdminPermissionsManager />}

          {/* SITE & RAZORPAY SETTINGS */}
          {tab === 'settings' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#5B0E42]">
                  Profile, Site & Razorpay Settings
                </h2>
                <p className="text-sm text-[#5A5266]">
                  Upload your admin profile photo, manage school branding, and configure payments.
                </p>
              </div>

              {/* Admin Profile & Photo Card */}
              <div className="bg-white border border-[#E6DFEE] rounded-3xl p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                  <div className="flex items-center gap-4">
                    <AdminAvatar
                      name={currentAdmin.fullName}
                      avatarUrl={currentAdmin.avatarUrl}
                      size="lg"
                      className="border-2 border-[#E6DFEE]"
                    />
                    <div>
                      <div className="font-display text-lg font-bold text-[#5B0E42]">
                        {currentAdmin.fullName}
                      </div>
                      <div className="text-xs text-[#5A5266]">
                        {currentAdmin.email} • {roleLabel(currentAdmin.role)} ({currentAdmin.department})
                      </div>
                      <p className="text-[11px] text-[#7A7185] mt-1">
                        This photo and name appear on both the Admin Login screen and dashboard
                        sidebar.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#5B0E42] text-white text-xs font-bold hover:bg-[#7E1B5D] cursor-pointer shadow-sm">
                      <Upload className="w-3.5 h-3.5 text-[#FDE68A]" />
                      {currentAdmin.avatarUrl ? 'Change Photo' : 'Upload Photo'}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarUpload}
                        className="hidden"
                      />
                    </label>
                    {currentAdmin.avatarUrl && (
                      <button
                        type="button"
                        onClick={handleRemoveAvatar}
                        className="px-4 py-2.5 rounded-full border border-[#D5CADE] text-xs font-semibold text-[#5A5266] hover:bg-[#F8F5FC] cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>

                {/* Super Admin self name / email / department editor */}
                {currentAdmin.role === 'super_admin' ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setProfileError(null);
                      if (!profileName.trim() || !profileEmail.trim()) {
                        setProfileError('Name and email address are required.');
                        return;
                      }
                      const res = updateAdminUser(currentAdmin.id, {
                        fullName: profileName.trim(),
                        email: profileEmail.trim(),
                        department: profileDept.trim() || 'Principal Office',
                      });
                      if (!res.ok) {
                        setProfileError(res.error ?? 'Could not update profile.');
                      }
                    }}
                    className="pt-4 border-t border-[#E6DFEE] space-y-4"
                  >
                    <div className="grid sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-[#4A4256] mb-1">
                          Your Full Name
                        </label>
                        <input
                          type="text"
                          required
                          value={profileName}
                          onChange={(e) => setProfileName(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F5FC] border border-[#D5CADE] text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5B0E42]/20"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#4A4256] mb-1">
                          Your Admin Email
                        </label>
                        <input
                          type="email"
                          required
                          value={profileEmail}
                          onChange={(e) => setProfileEmail(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F5FC] border border-[#D5CADE] text-sm font-mono focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5B0E42]/20"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#4A4256] mb-1">
                          Position / Department
                        </label>
                        <input
                          type="text"
                          value={profileDept}
                          onChange={(e) => setProfileDept(e.target.value)}
                          placeholder="e.g. Principal Office"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F5FC] border border-[#D5CADE] text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5B0E42]/20"
                        />
                      </div>
                    </div>
                    {profileError && (
                      <p className="text-xs font-semibold text-[#3B4FC4]">{profileError}</p>
                    )}
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#3B4FC4] text-white text-xs sm:text-sm font-bold hover:bg-[#2F3FA3] cursor-pointer shadow-sm"
                      >
                        <Save className="w-4 h-4" />
                        Save My Profile
                      </button>
                    </div>
                  </form>
                ) : (
                  <p className="pt-3 border-t border-[#E6DFEE] text-xs text-[#7A7185]">
                    Only the Super Admin can update account names, emails, or positions.
                  </p>
                )}
              </div>

              {!hasPermission('manage_settings') ? (
                <div className="bg-white border border-[#E6DFEE] rounded-3xl p-10 text-center text-sm text-[#5A5266]">
                  Requires <code>manage_settings</code> permission (Super Admin).
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    updateSettings(settingsDraft);
                  }}
                  className="bg-white border border-[#E6DFEE] rounded-3xl p-6 space-y-5"
                >
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#4A4256] mb-1">
                        School Name
                      </label>
                      <input
                        type="text"
                        value={settingsDraft.schoolName}
                        onChange={(e) =>
                          setSettingsDraft({ ...settingsDraft, schoolName: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#D5CADE] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#4A4256] mb-1">
                        Academic Session
                      </label>
                      <input
                        type="text"
                        value={settingsDraft.academicSession}
                        onChange={(e) =>
                          setSettingsDraft({ ...settingsDraft, academicSession: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#D5CADE] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#4A4256] mb-1">
                        Phone Number
                      </label>
                      <input
                        type="text"
                        value={settingsDraft.phone}
                        onChange={(e) =>
                          setSettingsDraft({ ...settingsDraft, phone: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#D5CADE] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#4A4256] mb-1">
                        Late Fee per Month (₹)
                      </label>
                      <input
                        type="number"
                        value={settingsDraft.lateFeePerMonth}
                        onChange={(e) =>
                          setSettingsDraft({
                            ...settingsDraft,
                            lateFeePerMonth: Number(e.target.value),
                          })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#D5CADE] text-sm font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#4A4256] mb-1">
                      Top Announcement Ticker Text
                    </label>
                    <input
                      type="text"
                      value={settingsDraft.tickerText}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, tickerText: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#D5CADE] text-sm"
                    />
                  </div>

                  <div className="bg-[#F8F5FC] border border-[#E6DFEE] rounded-2xl p-4 space-y-3">
                    <div className="text-xs font-bold uppercase tracking-wider text-[#5B0E42]">
                      Razorpay Payment Gateway Integration
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#5A5266] mb-1">
                          Payment Mode
                        </label>
                        <select
                          value={settingsDraft.paymentMode}
                          onChange={(e) =>
                            setSettingsDraft({
                              ...settingsDraft,
                              paymentMode: e.target.value as 'demo' | 'razorpay_live',
                            })
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#D5CADE] text-sm bg-white"
                        >
                          <option value="demo">Demo / Test Checkout Simulator</option>
                          <option value="razorpay_live">Razorpay Live (Edge Function)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#5A5266] mb-1">
                          Razorpay Public Key ID (Never Secret Key)
                        </label>
                        <input
                          type="text"
                          value={settingsDraft.razorpayKeyId}
                          onChange={(e) =>
                            setSettingsDraft({ ...settingsDraft, razorpayKeyId: e.target.value })
                          }
                          placeholder="rzp_test_xxxxxxxxxxxx"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#D5CADE] text-sm font-mono bg-white"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <button
                      type="button"
                      onClick={resetDemoData}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#D5CADE] text-xs font-semibold text-[#5A5266] hover:bg-[#F1ECF7] cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reset Demo Data
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#5B0E42] text-white text-sm font-semibold hover:bg-[#7E1B5D] cursor-pointer"
                    >
                      <Save className="w-4 h-4 text-[#F59E0B]" />
                      Save & Publish Settings
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* AUDIT LOGS */}
          {tab === 'audit' && (
            <div className="space-y-4">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#5B0E42]">
                Security & Audit Trail
              </h2>
              {!hasPermission('view_audit_logs') ? (
                <div className="bg-white border border-[#E6DFEE] rounded-3xl p-10 text-center text-sm text-[#5A5266]">
                  Requires <code>view_audit_logs</code> permission.
                </div>
              ) : (
                <div className="bg-white border border-[#E6DFEE] rounded-3xl divide-y divide-[#E6DFEE]">
                  {db.auditLogs.map((log) => (
                    <div
                      key={log.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
                    >
                      <div>
                        <span className="font-bold text-[#5B0E42]">{log.action}</span>
                        <span className="text-[#5A5266]"> — {log.target}</span>
                        <div className="text-xs text-[#7A7185] mt-0.5">{log.details}</div>
                      </div>
                      <div className="text-right shrink-0 text-xs">
                        <div className="font-mono text-[#5B0E42]">{log.actorEmail}</div>
                        <div className="text-[11px] text-[#7A7185]">
                          {formatDate(log.createdAt)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      <ReceiptModal payment={activeReceipt} onClose={() => setActiveReceipt(null)} />
    </div>
  );
};
