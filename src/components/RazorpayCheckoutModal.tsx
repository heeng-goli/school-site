import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Smartphone,
  CreditCard,
  Building2,
  X,
  Lock,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import { PaymentMethod } from '../types';
import { formatINR, generateRazorpayMockId } from '../lib/format';

interface RazorpayCheckoutModalProps {
  open: boolean;
  onClose: () => void;
  schoolName: string;
  studentName: string;
  admissionNo: string;
  periodLabel: string;
  amount: number;
  email: string;
  phone: string;
  onSuccess: (payload: {
    method: PaymentMethod;
    orderId: string;
    paymentId: string;
  }) => void;
}

export const RazorpayCheckoutModal: React.FC<RazorpayCheckoutModalProps> = ({
  open,
  onClose,
  schoolName,
  studentName,
  admissionNo,
  periodLabel,
  amount,
  email,
  phone,
  onSuccess,
}) => {
  const [selectedMethod, setSelectedMethod] = useState<'upi' | 'card' | 'netbanking'>('upi');
  const [upiId, setUpiId] = useState('parent@okhdfcbank');
  const [processing, setProcessing] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    if (open) {
      setProcessing(false);
      setConfirmed(false);
    }
  }, [open]);

  if (!open) return null;

  const handleConfirm = () => {
    setProcessing(true);
    const methodMap: Record<'upi' | 'card' | 'netbanking', PaymentMethod> = {
      upi: 'razorpay_upi',
      card: 'razorpay_card',
      netbanking: 'razorpay_netbanking',
    };
    window.setTimeout(() => {
      setProcessing(false);
      setConfirmed(true);
      const orderId = generateRazorpayMockId('order');
      const paymentId = generateRazorpayMockId('pay');
      window.setTimeout(() => {
        onSuccess({
          method: methodMap[selectedMethod],
          orderId,
          paymentId,
        });
      }, 650);
    }, 1100);
  };

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-[#3D082C]/70 backdrop-blur-sm">
      <div className="w-full max-w-md bg-white rounded-[28px] overflow-hidden shadow-2xl border border-[#E6DFEE]">
        {/* Razorpay-inspired Header */}
        <div className="bg-[#5B0E42] text-white p-5 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-[#F59E0B] text-[#5B0E42] text-[10px] font-bold uppercase tracking-wider">
                Razorpay Ready • Test Mode
              </span>
            </div>
            <h3 className="font-display text-xl font-bold mt-2">{schoolName}</h3>
            <p className="text-xs text-[#F7EDF4] mt-0.5">
              {studentName} • {admissionNo} • {periodLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/15 transition-colors cursor-pointer"
            aria-label="Close payment modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Amount Bar */}
        <div className="bg-[#F1ECF7] px-5 py-3.5 border-b border-[#E6DFEE] flex items-center justify-between">
          <span className="text-xs font-semibold text-[#5A5266] uppercase tracking-wider">
            Payable Total
          </span>
          <span className="font-mono text-2xl font-bold text-[#5B0E42]">{formatINR(amount)}</span>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          {confirmed ? (
            <div className="py-10 text-center space-y-3">
              <div className="w-16 h-16 rounded-full bg-[#F7EDF4] text-[#5B0E42] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <div className="font-display text-2xl font-bold text-[#5B0E42]">
                Payment Verified!
              </div>
              <p className="text-sm text-[#5A5266]">Generating your official fee receipt...</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'upi', label: 'UPI / QR', icon: Smartphone },
                    { id: 'card', label: 'Card', icon: CreditCard },
                    { id: 'netbanking', label: 'NetBank', icon: Building2 },
                  ] as const
                ).map((m) => {
                  const Icon = m.icon;
                  const active = selectedMethod === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedMethod(m.id)}
                      className={`p-3 rounded-2xl border text-center transition-all cursor-pointer ${
                        active
                          ? 'bg-[#F7EDF4]/60 border-[#5B0E42] text-[#5B0E42]'
                          : 'bg-[#F8F5FC] border-[#E6DFEE] text-[#5A5266] hover:border-[#5B0E42]/30'
                      }`}
                    >
                      <Icon className="w-5 h-5 mx-auto mb-1" />
                      <div className="text-xs font-semibold">{m.label}</div>
                    </button>
                  );
                })}
              </div>

              {selectedMethod === 'upi' && (
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-[#4A4256]">
                    Enter UPI ID (GPay / PhonePe / Paytm)
                  </label>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D5CADE] text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#5B0E42]/25"
                  />
                </div>
              )}

              {selectedMethod === 'card' && (
                <div className="space-y-2.5 bg-[#F8F5FC] border border-[#E6DFEE] rounded-2xl p-3.5 text-xs text-[#5A5266]">
                  <div className="font-semibold text-[#5B0E42]">Test Visa / Mastercard / RuPay</div>
                  <div className="font-mono bg-white border border-[#E6DFEE] px-3 py-2 rounded-lg">
                    4111 •••• •••• 1111
                  </div>
                  <div className="text-[11px]">
                    No real money is charged in Demo Mode. Live Razorpay popup activates once your
                    Razorpay Key ID is added in Admin Settings.
                  </div>
                </div>
              )}

              {selectedMethod === 'netbanking' && (
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {['HDFC Bank', 'ICICI Bank', 'SBI Online', 'Axis Bank'].map((bank) => (
                    <div
                      key={bank}
                      className="px-3 py-2.5 rounded-xl border border-[#E6DFEE] bg-[#F8F5FC] font-semibold text-[#5B0E42] text-center"
                    >
                      {bank}
                    </div>
                  ))}
                </div>
              )}

              <div className="text-[11px] text-[#7A7185] bg-[#FEF6E0]/60 border border-[#F59E0B]/30 rounded-xl px-3 py-2">
                Simulated checkout for preview ({phone} • {email}). Connect live Razorpay keys in{' '}
                <strong>Admin → Settings</strong> when going live.
              </div>

              <button
                type="button"
                disabled={processing}
                onClick={handleConfirm}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-full bg-[#5B0E42] text-white font-semibold text-sm hover:bg-[#7E1B5D] transition-colors shadow-lg shadow-[#5B0E42]/20 disabled:opacity-70 cursor-pointer"
              >
                {processing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Processing Secure Payment...
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4 text-[#F59E0B]" />
                    Confirm Demo Payment {formatINR(amount)}
                  </>
                )}
              </button>

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#7A7185]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#5B0E42]" />
                Secured via Razorpay Signature Verification Architecture
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
