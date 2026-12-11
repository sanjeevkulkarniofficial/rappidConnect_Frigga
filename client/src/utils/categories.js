import {
  Store,
  Scissors,
  Landmark,
  Car,
  Bike,
  UserCheck,
  Building2,
  ShoppingBasket,
  Sparkles,
} from 'lucide-react';

export const VENDOR_CATEGORIES = [
  'Shopkeeper',
  'Salon',
  'Bank',
  'Cab',
  'Auto',
  'Driver',
  'Hotel',
  'Daily Essentials',
];

export const CATEGORY_META = {
  All: {
    icon: Sparkles,
    gradient: 'from-cyan-100 to-violet-100',
    badge: 'bg-cyan-50 text-cyan-800 border-cyan-200',
  },
  Shopkeeper: {
    icon: Store,
    gradient: 'from-cyan-100 via-sky-50 to-slate-100',
    badge: 'bg-cyan-50 text-cyan-800 border-cyan-200',
  },
  Salon: {
    icon: Scissors,
    gradient: 'from-fuchsia-100 via-violet-50 to-slate-100',
    badge: 'bg-fuchsia-50 text-fuchsia-800 border-fuchsia-200',
  },
  Bank: {
    icon: Landmark,
    gradient: 'from-emerald-100 via-teal-50 to-slate-100',
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  Cab: {
    icon: Car,
    gradient: 'from-amber-100 via-orange-50 to-slate-100',
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  Auto: {
    icon: Bike,
    gradient: 'from-lime-100 via-emerald-50 to-slate-100',
    badge: 'bg-lime-50 text-lime-800 border-lime-200',
  },
  Driver: {
    icon: UserCheck,
    gradient: 'from-indigo-100 via-blue-50 to-slate-100',
    badge: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  },
  Hotel: {
    icon: Building2,
    gradient: 'from-violet-100 via-purple-50 to-slate-100',
    badge: 'bg-violet-50 text-violet-800 border-violet-200',
  },
  'Daily Essentials': {
    icon: ShoppingBasket,
    gradient: 'from-teal-100 via-cyan-50 to-slate-100',
    badge: 'bg-teal-50 text-teal-800 border-teal-200',
  },
};

export const RIDE_CATEGORIES = ['Cab', 'Auto', 'Driver'];

const safeImageUrl = (url) => {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  return /^https?:\/\/.+/i.test(trimmed) ? trimmed : '';
};

export const optimizeImageUrl = (url, width = 480) => {
  const safe = safeImageUrl(url);
  if (!safe) return '';
  if (safe.includes('images.unsplash.com')) {
    const base = safe.split('?')[0];
    return `${base}?auto=format&fit=crop&w=${width}&q=70`;
  }
  return safe;
};

export const formatPrice = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));
};

export const STATUS_COLORS = {
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Confirmed: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  Preparing: 'bg-violet-50 text-violet-700 border-violet-200',
  'Out for Delivery': 'bg-blue-50 text-blue-700 border-blue-200',
  'Ready for Pickup': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
};

export const PAYMENT_STATUS_COLORS = {
  Paid: 'text-emerald-700',
  Pending: 'text-amber-700',
  'Refund Initiated': 'text-violet-700',
};

export const ALLOWED_ITEM_TYPES_BY_CATEGORY = {
  Shopkeeper: ['product', 'service'],
  'Daily Essentials': ['product'],
  Salon: ['service'],
  Bank: ['service'],
  Hotel: ['service'],
  Cab: ['ride'],
  Auto: ['ride'],
  Driver: ['ride', 'service'],
};

export const VENDOR_CANCEL_REASONS = [
  'Item currently out of stock',
  'Store / kitchen closed early',
  'No driver or staff available for this slot',
  'Delivery address outside serviceable zone',
];

export const CUSTOMER_CANCEL_REASONS = [
  'Ordered by mistake',
  'Changed my delivery or pickup plan',
  'Found a faster alternative',
  'Scheduled time no longer works',
];
