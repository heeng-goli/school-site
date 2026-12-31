import React, { useMemo, useState } from 'react';
import {
  Search,
  CreditCard,
  Receipt,
  Bus,
  Utensils,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useSchool } from '../context/SchoolContext';
import { FeePayment, PaymentMethod } from '../types';
import { formatDate, formatINR, paymentMethodLabel } from '../lib/format';
import { RazorpayCheckoutModal } from './RazorpayCheckoutModal';
import { ReceiptModal } from './ReceiptModal';

type PortalTab = 'pay' | 'history';
type FeePeriod = 'quarter' | 'term' | 'remaining';

export const StudentPaymentPortal: React.FC = () => {
  const { db, recordFeePayment } = useSchool();
  const [tab, setTab] = useState<PortalTab>('pay');
  const [lookupInput, setLookupInput] = useState('BLM-2026-101');
  const [selectedStudentId, setSelectedStudentId] = useState<string>(db.students[0]?.id ?? '');
  const [period, setPeriod] = useState<FeePeriod>('quarter');
  const [addTransport, setAddTransport] = useState(false);
  const [addMeals, setAddMeals] = useState(false);

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [activeReceipt, setActiveReceipt] = useState<FeePayment | null>(null);

  const student = useMemo(
    () => db.students.find((s) => s.id === selectedStudentId) ?? db.students[0],
    [db.students, selectedStudentId]
  );

  const feeTier = useMemo(
    () => db.feeStructures.find((f) => f.id === student?.feeStructureId) ?? db.feeStructures[0],
    [db.feeStructures, student]
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = lookupInput.trim().toLowerCase();
    const match = db.students.find(
      (s) => s.admissionNo.toLowerCase() === q || s.fullName.toLowerCase().includes(q)
    );
    if (match) {
      setSelectedStudentId(match.id);
    }
  };

  const remainingAnnual = student ? Math.max(student.totalAnnualFee - student.paidAmount, 0) : 0;

  const baseAmount = useMemo(() => {
    if (!student || !feeTier) return 0;
    const annualCore = feeTier.tuitionAnnual + feeTier.developmentAnnual + feeTier.activityLabAnnual;
    if (period === 'quarter') return Math.round(annualCore / 4);
    if (period === 'term') return Math.round(annualCore / 2);
    return remainingAnnual || Math.round(annualCore / 4);
  }, [student, feeTier, period, remainingAnnual]);

  const addonsAmount = useMemo(() => {
    const multiplier = period === 'quarter' ? 0.25 : period === 'term' ? 0.5 : 1;
    let sum = 0;
    if (addTransport && feeTier) sum += Math.round(feeTier.transportOptionalAnnual * multiplier);
    if (addMeals) sum += Math.round(12000 * multiplier);
    return sum;
  }, [addTransport, addMeals, feeTier, period]);

  const periodLabel =
    period === 'quarter'
      ? `Quarter Installment (${db.settings.academicSession})`
      : period === 'term'
      ? `Half-Yearly Term (${db.settings.academicSession})`
      : `Balance Settlement (${db.settings.academicSession})`;

  const totalPayable = baseAmount + addonsAmount;

  const studentPayments = useMemo(() => {
    if (!student) return [];
    return db.payments.filter((p) => p.studentId === student.id);
  }, [db.payments, student]);

  const handlePaymentSuccess = ({
    method,
    orderId,
    paymentId,
  }: {
    method: PaymentMethod;
    orderId: string;
    paymentId: string;
  }) => {
    if (!student) return;
    setCheckoutOpen(false);
    const created = recordFeePayment({
      studentId: student.id,
      periodLabel,
      baseAmount,
      addonsAmount,
      lateFee: 0,
      paymentMethod: method,
      razorpayOrderId: orderId,
      razorpayPaymentId: paymentId,
      recordedByAdmin: false,
    });
    if (created) {
      setActiveReceipt(created);
    }
  };

  return (
    <section id="pay-fees" className="py-20 lg:py-28 bg-[#F8F5FC] modern-grid relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center max-w-2xl mx-auto mb-12 gsap-reveal">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#F7EDF4] text-[#5B0E42] text-xs font-semibold uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" />
            Student Online Fee Portal
          </span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#5B0E42] mt-3">
            Pay school fees in under 60 seconds
          </h2>
          <p className="text-[#5A5266] mt-3 text-base">
            Enter a student Admission ID to review dues, choose an installment, pay safely via our
            Razorpay-ready checkout, and download an instant digital receipt.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Left: Cartoon Payment Illustration & Quick Pick */}
          <div className="lg:col-span-5 space-y-6 gsap-reveal">
            <div className="bg-white border border-[#E6DFEE] rounded-[32px] p-5 sm:p-6 shadow-[0_12px_36px_-22px_rgba(20,61,50,0.2)]">
              <img
                src="./illustrations/online-fee-payment.jpg"
                alt="Happy parent and cartoon student completing online fee payment on a tablet"
                className="w-full h-auto object-contain illustration-blend"
              />
              <div className="mt-4 pt-4 border-t border-[#E6DFEE] flex items-center justify-between text-xs">
                <span className="font-semibold text-[#5B0E42] inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  {db.settings.paymentMode === 'razorpay_live' && db.settings.razorpayKeyId
                    ? 'Razorpay Live Gateway'
                    : 'Razorpay Sandbox / Demo Ready'}
                </span>
                <span className="text-[#5A5266]">UPI • Cards • NetBanking</span>
              </div>
            </div>

            {/* Quick Sample Students for effortless testing */}
            <div className="bg-white border border-[#E6DFEE] rounded-[28px] p-5 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-[#5A5266]">
                Try with Sample Students
              </div>
              <div className="flex flex-wrap gap-2">
                {db.students.map((s) => {
                  const active = s.id === student?.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        setSelectedStudentId(s.id);
                        setLookupInput(s.admissionNo);
                      }}
                      className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer flex items-center gap-2 ${
                        active
                          ? 'bg-[#5B0E42] text-white border-[#5B0E42]'
                          : 'bg-[#F8F5FC] text-[#1B1124] border-[#E6DFEE] hover:border-[#5B0E42]/40'
                      }`}
                    >
                      <span>{s.fullName}</span>
                      <span
                        className={`w-2 h-2 rounded-full ${
                          s.feeStatus === 'paid'
                            ? 'bg-emerald-400'
                            : s.feeStatus === 'partial'
                            ? 'bg-[#F59E0B]'
                            : 'bg-[#3B4FC4]'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-[#7A7185]">
                Color dot indicates current fee status: green (paid), gold (partial), coral (pending).
              </p>
            </div>
          </div>

          {/* Right: Interactive Portal Card */}
          <div className="lg:col-span-7 gsap-reveal">
            <div className="bg-white border border-[#E6DFEE] rounded-[36px] p-6 sm:p-8 shadow-[0_18px_50px_-24px_rgba(20,61,50,0.2)] space-y-6">
              {/* Portal Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex bg-[#F1ECF7] p-1 rounded-full border border-[#E6DFEE]">
                  <button
                    type="button"
                    onClick={() => setTab('pay')}
                    className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                      tab === 'pay' ? 'bg-[#5B0E42] text-white shadow-sm' : 'text-[#5A5266]'
                    }`}
                  >
                    <CreditCard className="w-4 h-4" />
                    Pay Fees Online
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('history')}
                    className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                      tab === 'history' ? 'bg-[#5B0E42] text-white shadow-sm' : 'text-[#5A5266]'
                    }`}
                  >
                    <Receipt className="w-4 h-4" />
                    Receipts ({studentPayments.length})
                  </button>
                </div>

                {/* Search Admission ID */}
                <form onSubmit={handleSearch} className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="w-4 h-4 text-[#7A7185] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={lookupInput}
                      onChange={(e) => setLookupInput(e.target.value)}
                      placeholder="Admission No. or Name"
                      className="pl-9 pr-3 py-2 rounded-full bg-[#F8F5FC] border border-[#D5CADE] text-xs font-medium w-44 sm:w-52 focus:outline-none focus:ring-2 focus:ring-[#5B0E42]/20"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-3.5 py-2 rounded-full bg-[#F59E0B] text-[#5B0E42] text-xs font-bold hover:bg-[#FBBF24] cursor-pointer"
                  >
                    Find
                  </button>
                </form>
              </div>

              {/* Active Student Card */}
              {student && (
                <div className="bg-[#F8F5FC] border border-[#E6DFEE] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h3 className="font-display text-xl font-bold text-[#5B0E42]">
                        {student.fullName}
                      </h3>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          student.feeStatus === 'paid'
                            ? 'bg-[#F7EDF4] text-[#5B0E42]'
                            : student.feeStatus === 'partial'
                            ? 'bg-[#FEF6E0] text-[#B45309]'
                            : 'bg-[#EEF1FC] text-[#3B4FC4]'
                        }`}
                      >
                        {student.feeStatus}
                      </span>
                    </div>
                    <div className="text-xs text-[#5A5266] mt-1">
                      <span className="font-mono font-semibold">{student.admissionNo}</span> •{' '}
                      {student.grade} ({student.section}) • Parent: {student.parentName}
                    </div>
                  </div>
                  <div className="sm:text-right shrink-0">
                    <div className="text-[11px] text-[#7A7185] font-medium">Annual Balance Due</div>
                    <div className="font-mono text-xl font-bold text-[#5B0E42]">
                      {formatINR(remainingAnnual)}
                    </div>
                    <div className="text-[11px] text-[#5A5266]">
                      Paid {formatINR(student.paidAmount)} of {formatINR(student.totalAnnualFee)}
                    </div>
                  </div>
                </div>
              )}

              {tab === 'pay' && student && (
                <div className="space-y-5">
                  {/* Installment Selection */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5A5266] mb-2.5">
                      1. Choose Fee Period
                    </label>
                    <div className="grid sm:grid-cols-3 gap-2.5">
                      {(
                        [
                          { id: 'quarter', title: 'Quarterly', sub: '3 Months Core' },
                          { id: 'term', title: 'Half-Yearly', sub: '6 Months Term' },
                          { id: 'remaining', title: 'Full Balance', sub: 'Settle All Dues' },
                        ] as { id: FeePeriod; title: string; sub: string }[]
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setPeriod(opt.id)}
                          className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                            period === opt.id
                              ? 'bg-[#5B0E42] text-white border-[#5B0E42] shadow-md'
                              : 'bg-white border-[#E6DFEE] text-[#1B1124] hover:border-[#5B0E42]/30'
                          }`}
                        >
                          <div className="text-sm font-bold">{opt.title}</div>
                          <div
                            className={`text-xs mt-0.5 ${
                              period === opt.id ? 'text-[#F7EDF4]' : 'text-[#7A7185]'
                            }`}
                          >
                            {opt.sub}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Optional Add-ons */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5A5266] mb-2.5">
                      2. Optional Facilities
                    </label>
                    <div className="grid sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setAddTransport((v) => !v)}
                        className={`p-3.5 rounded-2xl border flex items-center justify-between transition-all cursor-pointer ${
                          addTransport
                            ? 'bg-[#F7EDF4]/60 border-[#5B0E42] text-[#5B0E42]'
                            : 'bg-white border-[#E6DFEE] text-[#5A5266]'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2 text-xs font-semibold">
                          <Bus className="w-4 h-4" />
                          School Bus Transport
                        </span>
                        <span className="text-[11px] font-mono font-bold">
                          +{formatINR((feeTier?.transportOptionalAnnual ?? 0) / (period === 'quarter' ? 4 : period === 'term' ? 2 : 1))}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setAddMeals((v) => !v)}
                        className={`p-3.5 rounded-2xl border flex items-center justify-between transition-all cursor-pointer ${
                          addMeals
                            ? 'bg-[#FEF6E0]/70 border-[#F59E0B] text-[#B45309]'
                            : 'bg-white border-[#E6DFEE] text-[#5A5266]'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2 text-xs font-semibold">
                          <Utensils className="w-4 h-4" />
                          Organic Meal Plan
                        </span>
                        <span className="text-[11px] font-mono font-bold">
                          +{formatINR(12000 / (period === 'quarter' ? 4 : period === 'term' ? 2 : 1))}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Invoice Summary */}
                  <div className="bg-[#F1ECF7] border border-[#E6DFEE] rounded-2xl p-5 space-y-2.5">
                    <div className="flex justify-between text-sm text-[#5A5266]">
                      <span>{periodLabel}</span>
                      <span className="font-mono font-medium text-[#1B1124]">
                        {formatINR(baseAmount)}
                      </span>
                    </div>
                    {addonsAmount > 0 && (
                      <div className="flex justify-between text-sm text-[#5A5266]">
                        <span>Selected Add-ons</span>
                        <span className="font-mono font-medium text-[#1B1124]">
                          {formatINR(addonsAmount)}
                        </span>
                      </div>
                    )}
                    <div className="pt-3 border-t border-[#D5CADE] flex items-center justify-between">
                      <div>
                        <div className="text-xs font-bold uppercase tracking-wider text-[#5A5266]">
                          Total Payable
                        </div>
                        <div className="text-[11px] text-[#7A7185]">Includes GST exemption for education</div>
                      </div>
                      <div className="font-mono text-2xl sm:text-3xl font-bold text-[#5B0E42]">
                        {formatINR(totalPayable)}
                      </div>
                    </div>
                  </div>

                  {totalPayable === 0 ? (
                    <div className="flex items-center gap-2.5 text-sm font-medium text-[#5B0E42] bg-[#F7EDF4] rounded-2xl p-4">
                      <CheckCircle2 className="w-5 h-5 shrink-0" />
                      All dues for this academic session are cleared! You can download receipts in the
                      Receipts tab.
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setCheckoutOpen(true)}
                      className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-full bg-[#3B4FC4] text-white font-bold text-sm sm:text-base hover:bg-[#2F3FA3] shadow-lg shadow-[#3B4FC4]/25 hover:-translate-y-0.5 transition-all cursor-pointer"
                    >
                      <CreditCard className="w-5 h-5" />
                      Proceed to Pay {formatINR(totalPayable)} with Razorpay
                    </button>
                  )}

                  <div className="flex items-start gap-2 text-[11px] text-[#7A7185]">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#F59E0B]" />
                    <span>
                      Payment gateway is currently in <strong>Razorpay-Ready Demo Mode</strong>. You
                      can complete the full checkout & receipt flow now and plug in live Razorpay API
                      keys later without changing the UI.
                    </span>
                  </div>
                </div>
              )}

              {tab === 'history' && student && (
                <div className="space-y-3">
                  {studentPayments.length === 0 ? (
                    <div className="text-center py-10 bg-[#F8F5FC] rounded-2xl border border-dashed border-[#D5CADE] text-sm text-[#5A5266]">
                      No online payments recorded for {student.fullName} yet.
                    </div>
                  ) : (
                    studentPayments.map((pay) => (
                      <div
                        key={pay.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[#F8F5FC] border border-[#E6DFEE]"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-[#5B0E42]">
                              {pay.receiptNo}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-[#F7EDF4] text-[#5B0E42] text-[10px] font-bold uppercase">
                              {pay.status}
                            </span>
                          </div>
                          <div className="text-xs text-[#5A5266] mt-1">
                            {pay.periodLabel} • {paymentMethodLabel(pay.paymentMethod)} •{' '}
                            {formatDate(pay.paidAt)}
                          </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="font-mono font-bold text-base text-[#5B0E42]">
                            {formatINR(pay.totalAmount)}
                          </span>
                          <button
                            type="button"
                            onClick={() => setActiveReceipt(pay)}
                            className="px-3.5 py-2 rounded-full bg-[#5B0E42] text-white text-xs font-semibold hover:bg-[#7E1B5D] cursor-pointer"
                          >
                            View Receipt
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {student && (
        <RazorpayCheckoutModal
          open={checkoutOpen}
          onClose={() => setCheckoutOpen(false)}
          schoolName={db.settings.schoolName}
          studentName={student.fullName}
          admissionNo={student.admissionNo}
          periodLabel={periodLabel}
          amount={totalPayable}
          email={student.parentEmail}
          phone={student.parentPhone}
          onSuccess={handlePaymentSuccess}
        />
      )}

      <ReceiptModal payment={activeReceipt} onClose={() => setActiveReceipt(null)} />
    </section>
  );
};
