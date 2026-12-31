import { Calendar, MapPin, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  CurrencyCode,
  STUDIO_EQUIPMENT,
  STUDIO_TESTIMONIALS,
} from '../data/studioData';
import { formatCurrency, SavedBooking } from '../utils/studioLogic';

interface AboutPanelProps {
  initialTab: 'story' | 'bookings';
  bookings: SavedBooking[];
  currency: CurrencyCode;
  onClose: () => void;
  onDeleteBooking: (reference: string) => void;
  onStartBooking: () => void;
}

export function AboutPanel({
  initialTab,
  bookings,
  currency,
  onClose,
  onDeleteBooking,
  onStartBooking,
}: AboutPanelProps) {
  const [tab, setTab] = useState<'story' | 'bookings'>(initialTab);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  return (
    <aside
      role="dialog"
      aria-modal="false"
      aria-label="About Palmyrah Dreams Studio and Saved Bookings"
      className="fixed top-14 sm:top-16 right-0 bottom-0 z-25 w-full max-w-2xl bg-[#F8F5EF] dark:bg-[#131B20] border-l border-[#2A2622]/12 dark:border-white/12 shadow-2xl flex flex-col"
    >
      {/* Header */}
      <div className="px-6 sm:px-8 pt-6 pb-5 border-b border-[#2A2622]/10 dark:border-white/10 flex items-start justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#6C6358] dark:text-[#9CA6AD]">
            Established in Jaffna · Working Across Sri Lanka
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1A1815] dark:text-[#F5F1E8] tracking-tight">
            The Atelier &amp; Bookings
          </h2>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close Studio Story and Bookings"
          className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#2A2622]/12 dark:border-white/12 text-[#3F3A34] dark:text-[#CBD3D8] hover:bg-[#EAE4D8] dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Internal Tab Switcher */}
      <div className="px-6 sm:px-8 py-3.5 border-b border-[#2A2622]/8 dark:border-white/8">
        <div
          role="tablist"
          aria-label="Atelier information tabs"
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#EAE4D8] dark:bg-[#1B252C]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'story'}
            onClick={() => setTab('story')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap min-h-[34px] ${
              tab === 'story'
                ? 'bg-white dark:bg-[#2A3740] text-[#1A1815] dark:text-white shadow-sm'
                : 'text-[#5A534A] dark:text-[#9CA7AF]'
            }`}
          >
            Atelier Story
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'bookings'}
            onClick={() => setTab('bookings')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap min-h-[34px] tabular-nums ${
              tab === 'bookings'
                ? 'bg-white dark:bg-[#2A3740] text-[#1A1815] dark:text-white shadow-sm'
                : 'text-[#5A534A] dark:text-[#9CA7AF]'
            }`}
          >
            My Bookings ({bookings.length})
          </button>
        </div>
      </div>

      {/* Tab Body */}
      <div className="flex-1 overflow-y-auto studio-scroll px-6 sm:px-8 py-6">
        {tab === 'story' ? (
          <div className="space-y-8">
            {/* Editorial Studio Introduction */}
            <section className="space-y-3">
              <p className="text-sm sm:text-[15px] text-[#332E28] dark:text-[#DCE1E5] leading-relaxed">
                Named after the resilient northern palmyrah palms that frame Jaffna&apos;s coastal
                horizons, <strong>Palmyrah Dreams Studio</strong> is an editorial photography house
                dedicated to unhurried light, tactile color, and Sri Lankan architectural heritage.
              </p>
              <p className="text-sm text-[#5B5349] dark:text-[#B0BAC1] leading-relaxed">
                Our flagship daylight space in Nallur pairs lime-plaster walls and louvered teak
                shutters with calibrated medium-format digital and 120mm analog workflows. From
                multi-day Hindu and Kandyan weddings in Jaffna and Colombo to boutique Bawa-inspired
                villas along the southern coast, every commission is graded in-house and printed on
                archival cotton rag.
              </p>

              {/* Quantitative Proof Strip */}
              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#2A2622]/10 dark:border-white/10">
                <div>
                  <p className="font-mono-tabular text-2xl font-semibold text-[#1A1815] dark:text-[#F5F1E8]">
                    240+
                  </p>
                  <p className="text-xs text-[#6B6258] dark:text-[#9CA7AF]">
                    Weddings &amp; commissions since 2019
                  </p>
                </div>
                <div>
                  <p className="font-mono-tabular text-2xl font-semibold text-[#1A1815] dark:text-[#F5F1E8]">
                    7–14d
                  </p>
                  <p className="text-xs text-[#6B6258] dark:text-[#9CA7AF]">
                    Full graded gallery turnaround
                  </p>
                </div>
                <div>
                  <p className="font-mono-tabular text-2xl font-semibold text-[#1A1815] dark:text-[#F5F1E8]">
                    9 Prov.
                  </p>
                  <p className="text-xs text-[#6B6258] dark:text-[#9CA7AF]">
                    Island-wide travel from Jaffna &amp; Colombo
                  </p>
                </div>
              </div>
            </section>

            {/* Studio Equipment */}
            <section className="space-y-3">
              <h3 className="font-display text-2xl font-semibold text-[#1A1815] dark:text-[#F5F1E8]">
                Camera &amp; Darkroom Inventory
              </h3>
              <dl className="divide-y divide-[#2A2622]/10 dark:divide-white/10 border-y border-[#2A2622]/10 dark:border-white/10">
                {STUDIO_EQUIPMENT.map((row) => (
                  <div
                    key={row.category}
                    className="py-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1"
                  >
                    <dt className="text-xs font-semibold text-[#6E655A] dark:text-[#9AA5AD]">
                      {row.category}
                    </dt>
                    <dd className="font-mono-tabular text-xs text-[#1D1A16] dark:text-[#E8E3D8]">
                      {row.item}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>

            {/* Client Testimonials */}
            <section className="space-y-4">
              <h3 className="font-display text-2xl font-semibold text-[#1A1815] dark:text-[#F5F1E8]">
                Client Notes
              </h3>
              <div className="space-y-4">
                {STUDIO_TESTIMONIALS.map((t) => (
                  <blockquote
                    key={t.id}
                    className="p-5 rounded-2xl bg-white dark:bg-[#18232B] border border-[#2A2622]/10 dark:border-white/10 space-y-3"
                  >
                    <p className="text-sm text-[#2F2B26] dark:text-[#DCE1E5] leading-relaxed">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                    <footer className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pt-2 border-t border-[#2A2622]/8 dark:border-white/8 text-xs">
                      <span className="font-semibold text-[#1A1815] dark:text-[#F5F1E8]">
                        {t.name} ·{' '}
                        <span className="font-normal text-[#6B6258] dark:text-[#9BA5AD]">
                          {t.role}, {t.location}
                        </span>
                      </span>
                      <span className="font-medium text-[#1B4332] dark:text-[#E0AE56]">
                        {t.outcome}
                      </span>
                    </footer>
                  </blockquote>
                ))}
              </div>
            </section>

            {/* Studio Contact & Hours */}
            <section className="p-5 rounded-2xl bg-[#EFE9DD] dark:bg-[#18232B] border border-[#2A2622]/10 dark:border-white/10 space-y-2 text-xs text-[#4C453D] dark:text-[#BCC5CC]">
              <p className="font-semibold text-sm text-[#1A1815] dark:text-[#F5F1E8]">
                Visit the Atelier
              </p>
              <p>No. 42 Temple Road, Nallur, Jaffna 40000, Sri Lanka</p>
              <p>Colombo Consultations: Ward Place, Colombo 07 (By Appointment)</p>
              <p className="font-mono-tabular">
                Tue–Sun · 09:00 AM – 06:30 PM IST · hello@palmyrah.studio · +94 77 412 8900
              </p>
            </section>
          </div>
        ) : (
          /* Saved Bookings Tab */
          <div className="space-y-4">
            {bookings.length === 0 ? (
              <div className="rounded-2xl bg-white dark:bg-[#18232B] border border-[#2A2622]/10 dark:border-white/10 p-8 text-center space-y-4">
                <Calendar className="w-8 h-8 mx-auto text-[#6F665B] dark:text-[#8F9BA3]" />
                <div className="space-y-1">
                  <h3 className="font-display text-2xl font-semibold text-[#1A1815] dark:text-[#F5F1E8]">
                    No Reserved Sessions Yet
                  </h3>
                  <p className="text-sm text-[#5D564C] dark:text-[#A9B3BA] max-w-sm mx-auto">
                    Click the portrait cyclorama in our 3D studio or start a booking request to save your personalized shoot pass here.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onStartBooking}
                  className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#1B4332] text-[#FAF8F3] hover:bg-[#143326] dark:bg-[#C9963B] dark:text-[#121614] dark:hover:bg-[#D9A74D] transition-colors cursor-pointer min-h-[44px]"
                >
                  Book a Session
                </button>
              </div>
            ) : (
              bookings.map((booking) => (
                <article
                  key={booking.reference}
                  className="rounded-2xl bg-white dark:bg-[#18232B] border border-[#2A2622]/10 dark:border-white/10 p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-0.5">
                      <p className="font-mono-tabular text-xs font-semibold text-[#1B4332] dark:text-[#E0AE56]">
                        {booking.reference} · {booking.status}
                      </p>
                      <h3 className="font-display text-2xl font-semibold text-[#1A1815] dark:text-[#F5F1E8]">
                        {booking.packageName}
                      </h3>
                    </div>
                    <p className="font-mono-tabular text-base font-semibold text-[#1A1815] dark:text-[#F5F1E8] whitespace-nowrap">
                      {formatCurrency(booking.totalLkr, booking.totalUsd, currency)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#595249] dark:text-[#B0BAC1]">
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Calendar className="w-3.5 h-3.5" />
                      {booking.date} ({booking.timeSlot.split(' — ')[0]})
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {booking.locationName}
                    </span>
                  </div>

                  <p className="text-xs text-[#4C453D] dark:text-[#C5CED4]">
                    Client: {booking.clientName} · {booking.email} · {booking.phone}
                  </p>

                  {booking.addonLabels.length > 0 && (
                    <p className="text-xs text-[#6B6258] dark:text-[#98A4AC]">
                      Add-ons: {booking.addonLabels.join(' · ')}
                    </p>
                  )}

                  {booking.notes && (
                    <p className="text-xs italic text-[#5C554B] dark:text-[#A4B0B8]">
                      &ldquo;{booking.notes}&rdquo;
                    </p>
                  )}

                  <div className="pt-3 border-t border-[#2A2622]/8 dark:border-white/8 flex items-center justify-end">
                    <button
                      type="button"
                      onClick={() => onDeleteBooking(booking.reference)}
                      aria-label={`Cancel booking ${booking.reference}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg text-[#9A2B1F] dark:text-[#F28B82] hover:bg-[#9A2B1F]/8 dark:hover:bg-[#F28B82]/12 transition-colors cursor-pointer min-h-[34px]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Cancel Inquiry</span>
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
