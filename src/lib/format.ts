export const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80';

export const FALLBACK_AVATAR =
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80';

export function formatINR(amount: number | string | undefined | null): string {
  const num = Number(amount ?? 0);
  if (!Number.isFinite(num)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: num % 1 === 0 ? 0 : 2,
  }).format(num);
}

export function isValidIndianPin(pin: string): boolean {
  return /^[1-9][0-9]{5}$/.test(pin.trim());
}

export function isValidIndianPhone(phone: string): boolean {
  const cleaned = phone.replace(/[\s\-()]/g, '');
  return /^(\+91)?[6-9][0-9]{9}$/.test(cleaned);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function estimateDeliveryByPin(pin: string): {
  serviceable: boolean;
  codAvailable: boolean;
  standardDays: string;
  expressDays: string;
  message: string;
} {
  const trimmed = pin.trim();
  if (!isValidIndianPin(trimmed)) {
    return {
      serviceable: false,
      codAvailable: false,
      standardDays: '',
      expressDays: '',
      message: 'Please enter a valid 6-digit Indian PIN code.',
    };
  }

  const firstDigit = Number(trimmed[0]);
  // Major metro/urban prefixes typically receive faster transit
  const isMetro = ['1', '2', '3', '4', '5', '6', '7'].includes(trimmed[0]);
  const codAvailable = firstDigit <= 8;

  return {
    serviceable: true,
    codAvailable,
    standardDays: isMetro ? '3–5 business days' : '5–7 business days',
    expressDays: isMetro ? '1–2 business days' : '3–4 business days',
    message: `Delivery estimate for PIN ${trimmed} (final availability confirmed at checkout).`,
  };
}

export function formatPaymentMethodLabel(method: string): string {
  switch (method) {
    case 'upi':
      return 'UPI';
    case 'card':
      return 'Debit / Credit Card';
    case 'netbanking':
      return 'Net Banking';
    case 'cod':
      return 'Cash on Delivery (COD)';
    default:
      return method;
  }
}

export function formatPaymentStatusLabel(status: string): string {
  switch (status) {
    case 'paid':
      return 'Paid';
    case 'pending_integration':
      return 'Payment Pending (Gateway Setup Required)';
    case 'failed':
      return 'Failed';
    case 'refunded':
      return 'Refunded';
    default:
      return 'Pending';
  }
}

export const FREE_SHIPPING_THRESHOLD = 999;
export const STANDARD_SHIPPING_FEE = 99;
export const EXPRESS_SHIPPING_FEE = 199;
export const GST_RATE = 0.18;
