import { CalendarCheck2, CheckCircle2, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import {
  BOOKING_ADDONS,
  CurrencyCode,
  STUDIO_LOCATIONS,
  STUDIO_PACKAGES,
  STUDIO_TIME_SLOTS,
} from '../data/studioData';
import {
  BookingValidationErrors,
  calculateEstimate,
  formatCurrency,
  generateBookingReference,
  getDefaultBookingDate,
  getTodayIsoDate,
  hasValidationErrors,
  SavedBooking,
  validateBookingForm,
} from '../utils/studioLogic';

interface BookingPanelProps {
  initialPackageId: string;
  initialAddonIds: string[];
  initialNote: string;
  currency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
  onClose: () => void;
  onBookingCreated: (booking: SavedBooking) => void;
  onOpenMyBookings: () => void;
}

export function BookingPanel({
  initialPackageId,
  initialAddonIds,
  initialNote,
  currency,
  onCurrencyChange,
  onClose,
  onBookingCreated,
  onOpenMyBookings,
}: BookingPanelProps) {
  const [packageId, setPackageId] = useState(initialPackageId);
  const [addonIds, setAddonIds] = useState<string[]>(initialAddonIds);
  const [locationId, setLocationId] = useState(STUDIO_LOCATIONS[0].id);
  const [date, setDate] = useState(getDefaultBookingDate());
  const [timeSlot, setTimeSlot] = useState(STUDIO_TIME_SLOTS[1]);
  const [clientName, setClientName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState(initialNote);
  const [errors, setErrors] = useState<BookingValidationErrors>({});
  const [confirmedBooking, setConfirmedBooking] = useState<SavedBooking | null>(null);

  useEffect(() => {
    setPackageId(initialPackageId);
  }, [initialPackageId]);

  useEffect(() => {
    setAddonIds(initialAddonIds);
  }, [initialAddonIds]);

  useEffect(() => {
    if (initialNote) {
      setNotes(initialNote);
    }
  }, [initialNote]);

  const toggleAddon = (id: string) => {
    setAddonIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const estimate = calculateEstimate(packageId, addonIds);
  const selectedPackage =
    STUDIO_PACKAGES.find((p) => p.id === packageId) ?? STUDIO_PACKAGES[0];
  const selectedLocation =
    STUDIO_LOCATIONS.find((l) => l.id === locationId) ?? STUDIO_LOCATIONS[0];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const todayIso = getTodayIsoDate();
    const validationErrors = validateBookingForm(
      {
        packageId,
        addonIds,
        locationId,
        date,
        timeSlot,
        clientName,
        email,
        phone,
        notes,
        currency,
      },
      todayIso,
    );

    if (hasValidationErrors(validationErrors)) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    const booking: SavedBooking = {
      reference: generateBookingReference(),
      createdAt: new Date().toISOString(),
      packageId: selectedPackage.id,
      packageName: selectedPackage.name,
      addonIds: [...addonIds],
      addonLabels: BOOKING_ADDONS.filter((a) => addonIds.includes(a.id)).map(
        (a) => a.label,
      ),
      locationId: selectedLocation.id,
      locationName: selectedLocation.name,
      date,
      timeSlot,
      clientName: clientName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      notes: notes.trim(),
      currency,
      totalLkr: estimate.totalLkr,
      totalUsd: estimate.totalUsd,
      status: 'Confirmed Inquiry',
    };

    onBookingCreated(booking);
    setConfirmedBooking(booking);
  };

  const startNewBooking = () => {
    setConfirmedBooking(null);
    setClientName('');
    setEmail('');
    setPhone('');
    setNotes('');
    setErrors({});
  };

  return (
    <aside
      role="dialog"
      aria-modal="false"
      aria-label="Book a Photography Session"
      className="fixed top-14 sm:top-16 right-0 bottom-0 z-25 w-full max-w-2xl bg-[#F8F5EF] dark:bg-[#131B20] border-l border-[#2A2622]/12 dark:border-white/12 shadow-2xl flex flex-col"
    >
      {/* Header */}
      <div className="px-6 sm:px-8 pt-6 pb-5 border-b border-[#2A2622]/10 dark:border-white/10 flex items-start justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#6C6358] dark:text-[#9CA6AD]">
            Jaffna Flagship Atelier &amp; Island-Wide Travel · Sri Lanka
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1A1815] dark:text-[#F5F1E8] tracking-tight">
            {confirmedBooking ? 'Booking Reserved' : 'Book Your Session'}
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div
            role="group"
            aria-label="Quote currency"
            className="flex items-center p-1 rounded-lg bg-[#EAE4D8] dark:bg-[#1B252C]"
          >
            {(['LKR', 'USD'] as CurrencyCode[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => onCurrencyChange(code)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  currency === code
                    ? 'bg-white dark:bg-[#2A3740] text-[#1A1815] dark:text-white shadow-sm'
                    : 'text-[#5A534A] dark:text-[#9CA7AF]'
                }`}
              >
                {code}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Book Your Session"
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#2A2622]/12 dark:border-white/12 text-[#3F3A34] dark:text-[#CBD3D8] hover:bg-[#EAE4D8] dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Confirmation State OR Form State */}
      {confirmedBooking ? (
        <div className="flex-1 overflow-y-auto studio-scroll px-6 sm:px-8 py-8 space-y-6">
          <div className="rounded-2xl bg-white dark:bg-[#18232B] border border-[#1B4332]/25 dark:border-[#C9963B]/35 p-6 space-y-5">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-[#1B4332] dark:text-[#E0AE56] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-xs font-medium text-[#1B4332] dark:text-[#E0AE56]">
                  Inquiry Confirmed · Saved to Studio Pass
                </p>
                <h3 className="font-display text-2xl font-semibold text-[#1A1815] dark:text-[#F5F1E8]">
                  Thank you, {confirmedBooking.clientName}
                </h3>
                <p className="text-sm text-[#575046] dark:text-[#B4BDC4]">
                  Our producer in Jaffna will follow up via WhatsApp and email within 24 hours to finalize your shoot schedule and retainer invoice.
                </p>
              </div>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#2A2622]/10 dark:border-white/10 text-sm">
              <div>
                <dt className="text-xs text-[#70675C] dark:text-[#96A1A9]">
                  Booking Reference
                </dt>
                <dd className="font-mono-tabular font-semibold text-[#1A1815] dark:text-[#F5F1E8]">
                  {confirmedBooking.reference}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#70675C] dark:text-[#96A1A9]">
                  Estimated Investment
                </dt>
                <dd className="font-mono-tabular font-semibold text-[#1A1815] dark:text-[#F5F1E8]">
                  {formatCurrency(
                    confirmedBooking.totalLkr,
                    confirmedBooking.totalUsd,
                    currency,
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#70675C] dark:text-[#96A1A9]">Collection</dt>
                <dd className="font-medium text-[#1A1815] dark:text-[#F5F1E8]">
                  {confirmedBooking.packageName}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#70675C] dark:text-[#96A1A9]">
                  Date &amp; Light Window
                </dt>
                <dd className="font-medium text-[#1A1815] dark:text-[#F5F1E8] tabular-nums">
                  {confirmedBooking.date} · {confirmedBooking.timeSlot.split(' — ')[0]}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-[#70675C] dark:text-[#96A1A9]">Location</dt>
                <dd className="font-medium text-[#1A1815] dark:text-[#F5F1E8]">
                  {confirmedBooking.locationName}
                </dd>
              </div>
              {confirmedBooking.addonLabels.length > 0 && (
                <div className="sm:col-span-2">
                  <dt className="text-xs text-[#70675C] dark:text-[#96A1A9]">
                    Selected Add-Ons
                  </dt>
                  <dd className="text-[#3C3730] dark:text-[#CFD7DC]">
                    {confirmedBooking.addonLabels.join(' · ')}
                  </dd>
                </div>
              )}
            </dl>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOpenMyBookings}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#1B4332] text-[#FAF8F3] hover:bg-[#143326] dark:bg-[#C9963B] dark:text-[#121614] dark:hover:bg-[#D9A74D] transition-colors cursor-pointer min-h-[44px]"
            >
              <CalendarCheck2 className="w-4 h-4" />
              <span>View My Bookings</span>
            </button>
            <button
              type="button"
              onClick={startNewBooking}
              className="px-4 py-2.5 text-sm font-medium rounded-lg border border-[#2A2622]/15 dark:border-white/15 text-[#231F1B] dark:text-[#ECE7DC] hover:bg-[#EAE4D8] dark:hover:bg-white/10 transition-colors cursor-pointer min-h-[44px]"
            >
              Book Another Session
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex-1 flex flex-col min-h-0"
        >
          <div className="flex-1 overflow-y-auto studio-scroll px-6 sm:px-8 py-6 space-y-6">
            {/* Session Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2 space-y-1.5">
                <label
                  htmlFor="booking-package"
                  className="block text-xs font-semibold text-[#3C3730] dark:text-[#CFD7DC]"
                >
                  Photography Collection
                </label>
                <select
                  id="booking-package"
                  value={packageId}
                  onChange={(e) => setPackageId(e.target.value)}
                  className="w-full rounded-xl border border-[#2A2622]/16 dark:border-white/16 bg-white dark:bg-[#18232B] px-3.5 py-2.5 text-sm text-[#1A1815] dark:text-[#F5F1E8] focus:outline-2 focus:outline-[#1B4332] dark:focus:outline-[#C9963B]"
                >
                  {STUDIO_PACKAGES.map((pkg) => (
                    <option key={pkg.id} value={pkg.id}>
                      {pkg.name} ({formatCurrency(pkg.priceLkr, pkg.priceUsd, currency)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <label
                  htmlFor="booking-location"
                  className="block text-xs font-semibold text-[#3C3730] dark:text-[#CFD7DC]"
                >
                  Sri Lanka Shoot Location
                </label>
                <select
                  id="booking-location"
                  value={locationId}
                  onChange={(e) => setLocationId(e.target.value)}
                  className="w-full rounded-xl border border-[#2A2622]/16 dark:border-white/16 bg-white dark:bg-[#18232B] px-3.5 py-2.5 text-sm text-[#1A1815] dark:text-[#F5F1E8] focus:outline-2 focus:outline-[#1B4332] dark:focus:outline-[#C9963B]"
                >
                  {STUDIO_LOCATIONS.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.name} — {loc.region}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-[#6E655A] dark:text-[#96A1A9]">
                  {selectedLocation.travelNote}
                </p>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="booking-date"
                  className="block text-xs font-semibold text-[#3C3730] dark:text-[#CFD7DC]"
                >
                  Preferred Shoot Date
                </label>
                <input
                  id="booking-date"
                  type="date"
                  value={date}
                  min={getTodayIsoDate()}
                  onChange={(e) => {
                    setDate(e.target.value);
                    if (errors.date) setErrors((prev) => ({ ...prev, date: undefined }));
                  }}
                  aria-invalid={Boolean(errors.date)}
                  className="w-full rounded-xl border border-[#2A2622]/16 dark:border-white/16 bg-white dark:bg-[#18232B] px-3.5 py-2.5 text-sm text-[#1A1815] dark:text-[#F5F1E8] tabular-nums focus:outline-2 focus:outline-[#1B4332] dark:focus:outline-[#C9963B]"
                />
                {errors.date && (
                  <p role="alert" className="text-xs text-[#B42318] dark:text-[#F97066]">
                    {errors.date}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="booking-time"
                  className="block text-xs font-semibold text-[#3C3730] dark:text-[#CFD7DC]"
                >
                  Lighting Window
                </label>
                <select
                  id="booking-time"
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  className="w-full rounded-xl border border-[#2A2622]/16 dark:border-white/16 bg-white dark:bg-[#18232B] px-3.5 py-2.5 text-sm text-[#1A1815] dark:text-[#F5F1E8] focus:outline-2 focus:outline-[#1B4332] dark:focus:outline-[#C9963B]"
                >
                  {STUDIO_TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Optional Add-ons */}
            <fieldset className="space-y-2">
              <legend className="text-xs font-semibold text-[#3C3730] dark:text-[#CFD7DC]">
                Optional Add-Ons
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {BOOKING_ADDONS.map((addon) => {
                  const checked = addonIds.includes(addon.id);
                  return (
                    <label
                      key={addon.id}
                      className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition-colors ${
                        checked
                          ? 'bg-[#1B4332]/8 dark:bg-[#C9963B]/14 border-[#1B4332] dark:border-[#C9963B]'
                          : 'bg-white dark:bg-[#18232B] border-[#2A2622]/12 dark:border-white/12'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleAddon(addon.id)}
                        className="mt-0.5 h-4 w-4 accent-[#1B4332] dark:accent-[#C9963B] cursor-pointer"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-[#1A1815] dark:text-[#F5F1E8] leading-snug">
                          {addon.label}
                        </p>
                        <p className="font-mono-tabular text-[11px] text-[#6A6157] dark:text-[#9AA5AD]">
                          +{formatCurrency(addon.priceLkr, addon.priceUsd, currency)}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {/* Client Contact Fields */}
            <div className="pt-2 border-t border-[#2A2622]/10 dark:border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2 space-y-1.5">
                <label
                  htmlFor="booking-name"
                  className="block text-xs font-semibold text-[#3C3730] dark:text-[#CFD7DC]"
                >
                  Full Name
                </label>
                <input
                  id="booking-name"
                  type="text"
                  placeholder="e.g. Kavitha Sivakumar"
                  value={clientName}
                  onChange={(e) => {
                    setClientName(e.target.value);
                    if (errors.clientName) {
                      setErrors((prev) => ({ ...prev, clientName: undefined }));
                    }
                  }}
                  aria-invalid={Boolean(errors.clientName)}
                  className="w-full rounded-xl border border-[#2A2622]/16 dark:border-white/16 bg-white dark:bg-[#18232B] px-3.5 py-2.5 text-sm text-[#1A1815] dark:text-[#F5F1E8] placeholder:text-[#8C8275] focus:outline-2 focus:outline-[#1B4332] dark:focus:outline-[#C9963B]"
                />
                {errors.clientName && (
                  <p role="alert" className="text-xs text-[#B42318] dark:text-[#F97066]">
                    {errors.clientName}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="booking-email"
                  className="block text-xs font-semibold text-[#3C3730] dark:text-[#CFD7DC]"
                >
                  Email Address
                </label>
                <input
                  id="booking-email"
                  type="email"
                  placeholder="you@example.lk"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                  aria-invalid={Boolean(errors.email)}
                  className="w-full rounded-xl border border-[#2A2622]/16 dark:border-white/16 bg-white dark:bg-[#18232B] px-3.5 py-2.5 text-sm text-[#1A1815] dark:text-[#F5F1E8] placeholder:text-[#8C8275] focus:outline-2 focus:outline-[#1B4332] dark:focus:outline-[#C9963B]"
                />
                {errors.email && (
                  <p role="alert" className="text-xs text-[#B42318] dark:text-[#F97066]">
                    {errors.email}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="booking-phone"
                  className="block text-xs font-semibold text-[#3C3730] dark:text-[#CFD7DC]"
                >
                  Phone or WhatsApp
                </label>
                <input
                  id="booking-phone"
                  type="tel"
                  placeholder="+94 77 123 4567"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                  }}
                  aria-invalid={Boolean(errors.phone)}
                  className="w-full rounded-xl border border-[#2A2622]/16 dark:border-white/16 bg-white dark:bg-[#18232B] px-3.5 py-2.5 text-sm text-[#1A1815] dark:text-[#F5F1E8] placeholder:text-[#8C8275] focus:outline-2 focus:outline-[#1B4332] dark:focus:outline-[#C9963B]"
                />
                {errors.phone && (
                  <p role="alert" className="text-xs text-[#B42318] dark:text-[#F97066]">
                    {errors.phone}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <label
                  htmlFor="booking-notes"
                  className="block text-xs font-semibold text-[#3C3730] dark:text-[#CFD7DC]"
                >
                  Creative Vision &amp; Ceremony Notes (Optional)
                </label>
                <textarea
                  id="booking-notes"
                  rows={3}
                  placeholder="Share venue details, wardrobe colors, mood references, or special family moments..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-xl border border-[#2A2622]/16 dark:border-white/16 bg-white dark:bg-[#18232B] px-3.5 py-2.5 text-sm text-[#1A1815] dark:text-[#F5F1E8] placeholder:text-[#8C8275] focus:outline-2 focus:outline-[#1B4332] dark:focus:outline-[#C9963B] resize-none"
                />
              </div>
            </div>
          </div>

          {/* Sticky Live Quote & Submit Footer */}
          <div className="px-6 sm:px-8 py-4 border-t border-[#2A2622]/12 dark:border-white/12 bg-white dark:bg-[#172128] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-0.5">
              <p className="text-xs text-[#6B6258] dark:text-[#9DA7AF]">
                Estimated Total · 25% Retainer:{' '}
                <span className="font-mono-tabular font-medium">
                  {formatCurrency(estimate.depositLkr, estimate.depositUsd, currency)}
                </span>
              </p>
              <p
                data-testid="booking-total-display"
                className="font-mono-tabular text-xl font-semibold text-[#1A1815] dark:text-[#F5F1E8]"
              >
                {formatCurrency(estimate.totalLkr, estimate.totalUsd, currency)}
              </p>
            </div>

            <button
              type="submit"
              className="px-6 py-2.5 text-sm font-semibold rounded-lg bg-[#1B4332] text-[#FAF8F3] hover:bg-[#143326] dark:bg-[#C9963B] dark:text-[#121614] dark:hover:bg-[#D9A74D] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
            >
              Confirm Booking Request
            </button>
          </div>
        </form>
      )}
    </aside>
  );
}
