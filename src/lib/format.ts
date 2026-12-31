export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export function generateReceiptNo(): string {
  const num = Math.floor(1000 + Math.random() * 8999);
  return `BLM-RCPT-${num}`;
}

export function generateRazorpayMockId(prefix: 'order' | 'pay'): string {
  const token = Math.random().toString(36).slice(2, 10).toUpperCase();
  return `${prefix}_TEST_${token}`;
}

export function roleLabel(role: string): string {
  switch (role) {
    case 'super_admin':
      return 'Super Admin';
    case 'accountant':
      return 'Accountant';
    case 'academic_head':
      return 'Academic Head';
    case 'editor':
      return 'Content Editor';
    default:
      return role;
  }
}

export function paymentMethodLabel(method: string): string {
  switch (method) {
    case 'razorpay_upi':
      return 'Razorpay UPI';
    case 'razorpay_card':
      return 'Razorpay Card';
    case 'razorpay_netbanking':
      return 'Net Banking';
    case 'razorpay_demo':
      return 'Razorpay (Demo)';
    case 'cash':
      return 'Cash Counter';
    case 'bank_transfer':
      return 'Bank Transfer';
    default:
      return method;
  }
}
