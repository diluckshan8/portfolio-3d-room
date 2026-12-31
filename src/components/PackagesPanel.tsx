import { ArrowRight, Check, X } from 'lucide-react';
import { useState } from 'react';
import {
  BOOKING_ADDONS,
  CurrencyCode,
  STUDIO_PACKAGES,
} from '../data/studioData';
import { calculateEstimate, formatCurrency } from '../utils/studioLogic';

interface PackagesPanelProps {
  currency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
  onClose: () => void;
  onSelectPackageForBooking: (packageId: string, addonIds: string[]) => void;
}

export function PackagesPanel({
  currency,
  onCurrencyChange,
  onClose,
  onSelectPackageForBooking,
}: PackagesPanelProps) {
  const [selectedPkgId, setSelectedPkgId] = useState<string>('heritage-wedding');
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const estimate = calculateEstimate(selectedPkgId, selectedAddons);
  const activePkg =
    STUDIO_PACKAGES.find((p) => p.id === selectedPkgId) ?? STUDIO_PACKAGES[0];

  return (
    <aside
      role="dialog"
      aria-modal="false"
      aria-label="Photography Packages and Rates"
      className="fixed top-14 sm:top-16 right-0 bottom-0 z-25 w-full max-w-2xl bg-[#F8F5EF] dark:bg-[#131B20] border-l border-[#2A2622]/12 dark:border-white/12 shadow-2xl flex flex-col"
    >
      {/* Header */}
      <div className="px-6 sm:px-8 pt-6 pb-5 border-b border-[#2A2622]/10 dark:border-white/10 flex items-start justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#6C6358] dark:text-[#9CA6AD]">
            Transparent Island-Wide Collections · 25% Retainer Secures Date
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1A1815] dark:text-[#F5F1E8] tracking-tight">
            Collections &amp; Rates
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Currency segmented control */}
          <div
            role="group"
            aria-label="Display currency"
            className="flex items-center p-1 rounded-lg bg-[#EAE4D8] dark:bg-[#1B252C]"
          >
            {(['LKR', 'USD'] as CurrencyCode[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => onCurrencyChange(code)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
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
            aria-label="Close Packages and Rates"
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#2A2622]/12 dark:border-white/12 text-[#3F3A34] dark:text-[#CBD3D8] hover:bg-[#EAE4D8] dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Scrollable Collections + Add-ons Calculator */}
      <div className="flex-1 overflow-y-auto studio-scroll px-6 sm:px-8 py-6 space-y-8">
        {/* Collections List */}
        <section aria-label="Photography collections" className="space-y-4">
          {STUDIO_PACKAGES.map((pkg) => {
            const isSelected = pkg.id === selectedPkgId;
            return (
              <div
                key={pkg.id}
                className={`rounded-2xl p-5 border transition-colors ${
                  isSelected
                    ? 'bg-white dark:bg-[#1A262E] border-[#1B4332] dark:border-[#C9963B]'
                    : 'bg-white/75 dark:bg-[#172128] border-[#2A2622]/10 dark:border-white/10'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-[#6B6258] dark:text-[#9DA7AF]">
                      <span>{pkg.duration}</span>
                      {pkg.featured && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-[#1B4332] dark:text-[#E0AE56]">
                            Most Requested
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="font-display text-2xl font-semibold text-[#1A1815] dark:text-[#F5F1E8]">
                      {pkg.name}
                    </h3>
                  </div>

                  <p className="font-mono-tabular text-base sm:text-lg font-semibold text-[#1A1815] dark:text-[#F5F1E8] whitespace-nowrap shrink-0">
                    {formatCurrency(pkg.priceLkr, pkg.priceUsd, currency)}
                  </p>
                </div>

                <p className="mt-2 text-sm text-[#575047] dark:text-[#B4BDC4] leading-relaxed">
                  {pkg.tagline}
                </p>

                <p className="mt-2 text-xs font-medium text-[#3F3A33] dark:text-[#D1D8DC]">
                  {pkg.deliverables}
                </p>

                <ul className="mt-3 space-y-1.5 text-xs text-[#5A534A] dark:text-[#A8B2B9]">
                  {pkg.highlights.map((hl) => (
                    <li key={hl} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 mt-0.5 text-[#1B4332] dark:text-[#E0AE56] shrink-0" />
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 pt-3 border-t border-[#2A2622]/8 dark:border-white/8 flex items-center justify-between gap-3">
                  <span className="text-xs text-[#6F665B] dark:text-[#949FA7] truncate">
                    {pkg.idealFor}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedPkgId(pkg.id)}
                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[34px] ${
                      isSelected
                        ? 'bg-[#1B4332] text-[#FAF8F3] dark:bg-[#C9963B] dark:text-[#121614]'
                        : 'border border-[#2A2622]/15 dark:border-white/15 text-[#221F1B] dark:text-[#ECE7DC] hover:bg-[#EAE4D8] dark:hover:bg-white/10'
                    }`}
                  >
                    {isSelected ? 'Selected for Estimate' : 'Select Collection'}
                  </button>
                </div>
              </div>
            );
          })}
        </section>

        {/* Optional Studio Add-ons */}
        <section aria-label="Optional archival add-ons" className="space-y-3">
          <div>
            <h3 className="font-display text-2xl font-semibold text-[#1A1815] dark:text-[#F5F1E8]">
              Archival &amp; Production Add-Ons
            </h3>
            <p className="text-xs text-[#665E54] dark:text-[#9BA5AD]">
              Customize your selected collection with analog film, licensed aerials, or handcrafted Jaffna teak boxes.
            </p>
          </div>

          <div className="divide-y divide-[#2A2622]/10 dark:divide-white/10 border border-[#2A2622]/10 dark:border-white/10 rounded-2xl bg-white dark:bg-[#172128]">
            {BOOKING_ADDONS.map((addon) => {
              const checked = selectedAddons.includes(addon.id);
              return (
                <label
                  key={addon.id}
                  className="flex items-center justify-between gap-4 p-4 cursor-pointer hover:bg-[#F5F1E8]/70 dark:hover:bg-white/5 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleAddon(addon.id)}
                      className="mt-1 h-4 w-4 accent-[#1B4332] dark:accent-[#C9963B] cursor-pointer"
                    />
                    <div>
                      <p className="text-sm font-medium text-[#1A1815] dark:text-[#F5F1E8]">
                        {addon.label}
                      </p>
                      <p className="text-xs text-[#665E54] dark:text-[#9DA7AF]">
                        {addon.detail}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono-tabular text-xs font-semibold text-[#2A2622] dark:text-[#E5DFD2] whitespace-nowrap shrink-0">
                    +{formatCurrency(addon.priceLkr, addon.priceUsd, currency)}
                  </span>
                </label>
              );
            })}
          </div>
        </section>
      </div>

      {/* Sticky Estimate Summary & Book CTA */}
      <div className="px-6 sm:px-8 py-4 border-t border-[#2A2622]/12 dark:border-white/12 bg-white dark:bg-[#172128] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-0.5">
          <p className="text-xs text-[#6B6258] dark:text-[#9DA7AF]">
            {activePkg.name}
            {selectedAddons.length > 0 ? ` + ${selectedAddons.length} add-on${selectedAddons.length > 1 ? 's' : ''}` : ''}
          </p>
          <div className="flex items-baseline gap-3">
            <span className="font-mono-tabular text-xl font-semibold text-[#1A1815] dark:text-[#F5F1E8]">
              {formatCurrency(estimate.totalLkr, estimate.totalUsd, currency)}
            </span>
            <span className="font-mono-tabular text-xs text-[#6D6459] dark:text-[#9AA4AC]">
              25% retainer:{' '}
              {formatCurrency(estimate.depositLkr, estimate.depositUsd, currency)}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onSelectPackageForBooking(selectedPkgId, selectedAddons)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#1B4332] text-[#FAF8F3] hover:bg-[#143326] dark:bg-[#C9963B] dark:text-[#121614] dark:hover:bg-[#D9A74D] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
        >
          <span>Book This Collection</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
}
