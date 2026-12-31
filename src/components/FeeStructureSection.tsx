import React, { useState } from 'react';
import { Check, Bus, CalendarClock, ArrowRight, ShieldCheck, Info } from 'lucide-react';
import { useSchool } from '../context/SchoolContext';
import { formatINR } from '../lib/format';

type BillingView = 'annual' | 'quarterly' | 'monthly';

export const FeeStructureSection: React.FC = () => {
  const { db } = useSchool();
  const [billingView, setBillingView] = useState<BillingView>('quarterly');
  const [includeTransport, setIncludeTransport] = useState(false);

  const publishedFees = db.feeStructures
    .filter((f) => f.isPublished)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const divisor = billingView === 'annual' ? 1 : billingView === 'quarterly' ? 4 : 12;
  const suffix = billingView === 'annual' ? '/yr' : billingView === 'quarterly' ? '/qtr' : '/mo';

  const scrollToPay = () => {
    document.querySelector('#pay-fees')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="fee-structure" className="py-20 lg:py-28 bg-white border-y border-[#E6DFEE]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 gsap-reveal">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FEF6E0] text-[#B45309] text-xs font-semibold uppercase tracking-wider">
              Transparent Fee Structure • {db.settings.academicSession}
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#5B0E42] mt-3 leading-tight">
              Clear, honest fees with zero hidden charges
            </h2>
            <p className="text-[#5A5266] mt-3 text-base">
              Updated live from our Admin Console. Toggle between monthly, quarterly, or annual
              installments to plan effortlessly.
            </p>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex bg-[#F1ECF7] border border-[#E6DFEE] p-1 rounded-full">
              {(
                [
                  { id: 'monthly', label: 'Monthly' },
                  { id: 'quarterly', label: 'Quarterly' },
                  { id: 'annual', label: 'Annual' },
                ] as { id: BillingView; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setBillingView(opt.id)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    billingView === opt.id
                      ? 'bg-[#5B0E42] text-white shadow-sm'
                      : 'text-[#5A5266] hover:text-[#5B0E42]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setIncludeTransport((v) => !v)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
                includeTransport
                  ? 'bg-[#F7EDF4] border-[#5B0E42]/30 text-[#5B0E42]'
                  : 'bg-white border-[#E6DFEE] text-[#5A5266] hover:bg-[#F1ECF7]'
              }`}
            >
              <Bus className="w-4 h-4" />
              Transport {includeTransport ? 'Included' : 'Optional'}
            </button>
          </div>
        </div>

        {/* Comprehensive Fee Columns Table */}
        <div className="gsap-reveal bg-[#F8F5FC] border border-[#E6DFEE] rounded-[32px] overflow-hidden shadow-[0_14px_40px_-24px_rgba(20,61,50,0.18)] mb-12">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[760px]">
              <thead>
                <tr className="bg-[#5B0E42] text-[#F8F5FC] text-xs uppercase tracking-wider">
                  <th className="py-4 px-6 font-semibold">Grade / Wing</th>
                  <th className="py-4 px-4 font-semibold">Admission (One-Time)</th>
                  <th className="py-4 px-4 font-semibold">Tuition ({billingView})</th>
                  <th className="py-4 px-4 font-semibold">Dev. Fee ({billingView})</th>
                  <th className="py-4 px-4 font-semibold">Activity & Labs</th>
                  <th className="py-4 px-4 font-semibold">Bus Transport</th>
                  <th className="py-4 px-6 font-semibold text-right text-[#F59E0B]">
                    Total ({billingView})
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6DFEE]">
                {publishedFees.map((fee) => {
                  const recurringAnnual =
                    fee.tuitionAnnual +
                    fee.developmentAnnual +
                    fee.activityLabAnnual +
                    (includeTransport ? fee.transportOptionalAnnual : 0);
                  const totalView = recurringAnnual / divisor;

                  return (
                    <tr
                      key={fee.id}
                      className="bg-white hover:bg-[#F8F5FC] transition-colors group"
                    >
                      <td className="py-5 px-6">
                        <div className="font-display font-bold text-[#5B0E42] text-base">
                          {fee.gradeGroup}
                        </div>
                        <div className="text-xs font-medium text-[#3B4FC4]">{fee.gradesLabel}</div>
                      </td>
                      <td className="py-5 px-4 font-mono text-sm text-[#5A5266]">
                        {formatINR(fee.admissionOneTime)}
                      </td>
                      <td className="py-5 px-4 font-mono text-sm font-semibold text-[#1B1124]">
                        {formatINR(fee.tuitionAnnual / divisor)}
                        <span className="text-[11px] font-sans text-[#7A7185]">{suffix}</span>
                      </td>
                      <td className="py-5 px-4 font-mono text-sm text-[#5A5266]">
                        {formatINR(fee.developmentAnnual / divisor)}
                      </td>
                      <td className="py-5 px-4 font-mono text-sm text-[#5A5266]">
                        {formatINR(fee.activityLabAnnual / divisor)}
                      </td>
                      <td className="py-5 px-4 font-mono text-sm text-[#5A5266]">
                        {formatINR(fee.transportOptionalAnnual / divisor)}
                        {!includeTransport && (
                          <span className="block text-[10px] font-sans text-[#8B8296]">
                            optional
                          </span>
                        )}
                      </td>
                      <td className="py-5 px-6 text-right">
                        <div className="font-mono text-base font-bold text-[#5B0E42]">
                          {formatINR(totalView)}
                          <span className="text-[11px] font-sans font-medium text-[#5A5266]">
                            {suffix}
                          </span>
                        </div>
                        <div className="text-[10px] text-[#7A7185]">excl. one-time admission</div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="bg-[#F1ECF7] px-6 py-3.5 border-t border-[#E6DFEE] flex flex-wrap items-center justify-between gap-3 text-xs text-[#5A5266]">
            <span className="inline-flex items-center gap-2">
              <Info className="w-4 h-4 text-[#5B0E42]" />
              Sibling discount of 15% applies automatically to tuition fees for the second child.
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#5B0E42]">
              <CalendarClock className="w-4 h-4 text-[#3B4FC4]" />
              Late fee after due date: {formatINR(db.settings.lateFeePerMonth)}/month
            </span>
          </div>
        </div>

        {/* Highlight Cards Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {publishedFees.slice(0, 3).map((fee, idx) => {
            const featured = idx === 1;
            const totalRecurring =
              fee.tuitionAnnual +
              fee.developmentAnnual +
              fee.activityLabAnnual +
              (includeTransport ? fee.transportOptionalAnnual : 0);

            return (
              <div
                key={fee.id}
                className={`gsap-reveal rounded-[32px] p-6 sm:p-7 border transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between ${
                  featured
                    ? 'bg-[#5B0E42] text-[#F8F5FC] border-[#5B0E42] shadow-xl shadow-[#5B0E42]/20'
                    : 'bg-[#F8F5FC] text-[#1B1124] border-[#E6DFEE]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold ${
                        featured
                          ? 'bg-[#F59E0B] text-[#5B0E42]'
                          : 'bg-[#F7EDF4] text-[#5B0E42]'
                      }`}
                    >
                      {fee.gradesLabel}
                    </span>
                    {featured && (
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#F59E0B]">
                        Most Popular
                      </span>
                    )}
                  </div>
                  <h3
                    className={`font-display text-2xl font-bold ${
                      featured ? 'text-white' : 'text-[#5B0E42]'
                    }`}
                  >
                    {fee.gradeGroup}
                  </h3>
                  <div className="mt-4 flex items-baseline gap-1.5">
                    <span className="font-display text-4xl font-bold font-mono">
                      {formatINR(totalRecurring / divisor)}
                    </span>
                    <span
                      className={`text-sm ${featured ? 'text-[#F7EDF4]' : 'text-[#5A5266]'}`}
                    >
                      {suffix}
                    </span>
                  </div>
                  <p className={`text-xs mt-1 ${featured ? 'text-[#D8A7CB]' : 'text-[#7A7185]'}`}>
                    One-time admission: {formatINR(fee.admissionOneTime)} • Due: {fee.dueDateLabel}
                  </p>

                  <ul className="mt-6 space-y-2.5">
                    {fee.highlights.map((h) => (
                      <li key={h} className="flex items-center gap-2.5 text-sm">
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                            featured
                              ? 'bg-[#F59E0B]/20 text-[#F59E0B]'
                              : 'bg-[#5B0E42]/10 text-[#5B0E42]'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </span>
                        <span className={featured ? 'text-[#F8F5FC]/90' : 'text-[#4A4256]'}>
                          {h}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={scrollToPay}
                  className={`mt-7 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-sm font-semibold transition-all cursor-pointer ${
                    featured
                      ? 'bg-[#F59E0B] text-[#5B0E42] hover:bg-[#FBBF24]'
                      : 'bg-[#5B0E42] text-white hover:bg-[#7E1B5D]'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4" />
                  Pay Online Now
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
