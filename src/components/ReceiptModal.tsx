import React from 'react';
import { X, Printer, CheckCircle2 } from 'lucide-react';
import { FeePayment } from '../types';
import { useSchool } from '../context/SchoolContext';
import { formatDate, formatINR, paymentMethodLabel } from '../lib/format';

interface ReceiptModalProps {
  payment: FeePayment | null;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ payment, onClose }) => {
  const { db } = useSchool();
  if (!payment) return null;

  return (
    <div className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-[#3D082C]/70 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-white rounded-[28px] overflow-hidden shadow-2xl border border-[#E6DFEE]">
        {/* Top controls (hidden in print) */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#F1ECF7] border-b border-[#E6DFEE]">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5B0E42]">
            <CheckCircle2 className="w-4 h-4 text-[#5B0E42]" />
            Official Fee Receipt
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#5B0E42] text-white text-xs font-semibold hover:bg-[#7E1B5D] cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-black/10 text-[#1B1124] cursor-pointer"
              aria-label="Close receipt"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable body */}
        <div id="printable-receipt" className="p-6 sm:p-8 space-y-6 bg-white">
          <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#E6DFEE]">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-white border border-[#E6DFEE] p-1 flex items-center justify-center shrink-0">
                <img
                  src="./logo.png"
                  alt="Bloom Field Public School logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#5B0E42] leading-tight">
                  {db.settings.schoolName}
                </h3>
                <p className="text-[11px] text-[#5A5266]">{db.settings.address}</p>
              </div>
            </div>
            <div className="text-right shrink-0">
              <div className="font-mono text-xs font-bold text-[#3B4FC4]">{payment.receiptNo}</div>
              <div className="text-[11px] text-[#5A5266] mt-0.5">{formatDate(payment.paidAt)}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm bg-[#F8F5FC] border border-[#E6DFEE] rounded-2xl p-4">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-[#7A7185] font-semibold">
                Student Name
              </div>
              <div className="font-bold text-[#5B0E42]">{payment.studentName}</div>
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-wider text-[#7A7185] font-semibold">
                Admission No.
              </div>
              <div className="font-mono font-semibold text-[#1B1124]">{payment.admissionNo}</div>
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-wider text-[#7A7185] font-semibold">
                Grade
              </div>
              <div className="font-medium text-[#1B1124]">{payment.grade}</div>
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-wider text-[#7A7185] font-semibold">
                Payment Mode
              </div>
              <div className="font-medium text-[#1B1124]">
                {paymentMethodLabel(payment.paymentMethod)}
              </div>
            </div>
          </div>

          <div className="space-y-2.5 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-[#5A5266]">Fee Period ({payment.periodLabel})</span>
              <span className="font-mono font-medium">{formatINR(payment.baseAmount)}</span>
            </div>
            {payment.addonsAmount > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-[#5A5266]">Optional Add-ons (Transport / Meals)</span>
                <span className="font-mono font-medium">{formatINR(payment.addonsAmount)}</span>
              </div>
            )}
            {payment.lateFee > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-[#5A5266]">Late Fee</span>
                <span className="font-mono font-medium">{formatINR(payment.lateFee)}</span>
              </div>
            )}
            <div className="pt-3 mt-2 border-t border-dashed border-[#D5CADE] flex items-center justify-between">
              <span className="font-display font-bold text-lg text-[#5B0E42]">Total Paid</span>
              <span className="font-mono font-bold text-xl text-[#5B0E42]">
                {formatINR(payment.totalAmount)}
              </span>
            </div>
          </div>

          {(payment.razorpayPaymentId || payment.razorpayOrderId) && (
            <div className="text-[11px] font-mono text-[#5A5266] bg-[#F7EDF4]/45 border border-[#D8A7CB]/50 rounded-xl px-3.5 py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
              <span>Order ID: {payment.razorpayOrderId || '—'}</span>
              <span>Payment ID: {payment.razorpayPaymentId || '—'}</span>
            </div>
          )}

          <div className="flex items-center justify-between pt-2 text-[11px] text-[#7A7185]">
            <span>Computer-generated receipt • Valid without signature</span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#F7EDF4] text-[#5B0E42] font-bold uppercase tracking-wider">
              Paid
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
