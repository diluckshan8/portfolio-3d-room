import {
  BOOKING_ADDONS,
  CurrencyCode,
  PORTFOLIO_ITEMS,
  PortfolioCategory,
  PortfolioItem,
  STUDIO_PACKAGES,
} from '../data/studioData';

export interface BookingFormInput {
  packageId: string;
  addonIds: string[];
  locationId: string;
  date: string;
  timeSlot: string;
  clientName: string;
  email: string;
  phone: string;
  notes: string;
  currency: CurrencyCode;
}

export interface BookingValidationErrors {
  clientName?: string;
  email?: string;
  phone?: string;
  date?: string;
  packageId?: string;
  locationId?: string;
}

export interface SavedBooking {
  reference: string;
  createdAt: string;
  packageId: string;
  packageName: string;
  addonIds: string[];
  addonLabels: string[];
  locationId: string;
  locationName: string;
  date: string;
  timeSlot: string;
  clientName: string;
  email: string;
  phone: string;
  notes: string;
  currency: CurrencyCode;
  totalLkr: number;
  totalUsd: number;
  status: 'Confirmed Inquiry';
}

export interface EstimateBreakdown {
  baseLkr: number;
  baseUsd: number;
  addonsLkr: number;
  addonsUsd: number;
  totalLkr: number;
  totalUsd: number;
  depositLkr: number;
  depositUsd: number;
}

export const BOOKINGS_STORAGE_KEY = 'palmyrah_dreams_studio_bookings_v1';

export function calculateEstimate(
  packageId: string,
  addonIds: string[],
): EstimateBreakdown {
  const pkg = STUDIO_PACKAGES.find((p) => p.id === packageId) ?? STUDIO_PACKAGES[0];
  const uniqueAddons = new Set(addonIds);

  let addonsLkr = 0;
  let addonsUsd = 0;
  for (const addon of BOOKING_ADDONS) {
    if (uniqueAddons.has(addon.id)) {
      addonsLkr += addon.priceLkr;
      addonsUsd += addon.priceUsd;
    }
  }

  const totalLkr = pkg.priceLkr + addonsLkr;
  const totalUsd = pkg.priceUsd + addonsUsd;

  return {
    baseLkr: pkg.priceLkr,
    baseUsd: pkg.priceUsd,
    addonsLkr,
    addonsUsd,
    totalLkr,
    totalUsd,
    depositLkr: Math.round(totalLkr * 0.25),
    depositUsd: Math.round(totalUsd * 0.25),
  };
}

export function formatCurrency(
  amountLkr: number,
  amountUsd: number,
  currency: CurrencyCode,
): string {
  if (currency === 'USD') {
    return `$${amountUsd.toLocaleString('en-US')}`;
  }
  return `LKR ${amountLkr.toLocaleString('en-US')}`;
}

export function filterPortfolioItems(
  items: PortfolioItem[],
  category: PortfolioCategory,
): PortfolioItem[] {
  if (category === 'All') {
    return items;
  }
  return items.filter((item) => item.category === category);
}

export function getAdjacentPortfolioId(
  items: PortfolioItem[],
  currentId: string,
  direction: 'prev' | 'next',
): string | null {
  if (items.length === 0) return null;
  const idx = items.findIndex((item) => item.id === currentId);
  if (idx === -1) return items[0].id;
  const nextIdx =
    direction === 'next'
      ? (idx + 1) % items.length
      : (idx - 1 + items.length) % items.length;
  return items[nextIdx].id;
}

export function validateBookingForm(
  input: BookingFormInput,
  referenceDateIso?: string,
): BookingValidationErrors {
  const errors: BookingValidationErrors = {};

  const trimmedName = input.clientName.trim();
  if (trimmedName.length < 2) {
    errors.clientName = 'Please enter your full name (at least 2 characters).';
  }

  const trimmedEmail = input.email.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!trimmedEmail) {
    errors.email = 'Please enter an email address for your booking confirmation.';
  } else if (!emailRegex.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address (e.g. name@example.com).';
  }

  const digitsOnly = input.phone.replace(/[^\d+]/g, '');
  const numericDigits = digitsOnly.replace(/\+/g, '');
  if (!input.phone.trim()) {
    errors.phone = 'Please enter a Sri Lankan or WhatsApp phone number.';
  } else if (numericDigits.length < 9 || numericDigits.length > 15) {
    errors.phone = 'Phone number should include 9 to 15 digits (e.g. +94 77 123 4567).';
  }

  if (!input.date.trim()) {
    errors.date = 'Please select your preferred shoot date.';
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) {
    errors.date = 'Please choose a valid calendar date.';
  } else if (referenceDateIso && input.date < referenceDateIso) {
    errors.date = 'Please choose today or a future date for your session.';
  }

  if (!STUDIO_PACKAGES.some((p) => p.id === input.packageId)) {
    errors.packageId = 'Please select a photography package.';
  }

  if (!input.locationId.trim()) {
    errors.locationId = 'Please select a Sri Lanka shoot location.';
  }

  return errors;
}

export function hasValidationErrors(errors: BookingValidationErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function generateBookingReference(seed?: number): string {
  const numeric =
    typeof seed === 'number'
      ? Math.abs(Math.floor(seed)) % 9000 + 1000
      : Math.floor(1000 + Math.random() * 9000);
  const year = new Date().getFullYear();
  return `PDS-${year}-${numeric}`;
}

export function getDefaultBookingDate(now: Date = new Date()): string {
  const d = new Date(now.getTime());
  d.setDate(d.getDate() + 14);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function getTodayIsoDate(now: Date = new Date()): string {
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function parseStoredBookings(raw: string | null): SavedBooking[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SavedBooking =>
        typeof item === 'object' &&
        item !== null &&
        typeof item.reference === 'string' &&
        typeof item.clientName === 'string' &&
        typeof item.packageName === 'string',
    );
  } catch {
    return [];
  }
}

export function loadSavedBookings(): SavedBooking[] {
  if (typeof window === 'undefined') return [];
  try {
    return parseStoredBookings(window.localStorage.getItem(BOOKINGS_STORAGE_KEY));
  } catch {
    return [];
  }
}

export function persistSavedBookings(bookings: SavedBooking[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(bookings));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function getPortfolioById(id: string | null): PortfolioItem | null {
  if (!id) return null;
  return PORTFOLIO_ITEMS.find((item) => item.id === id) ?? null;
}
