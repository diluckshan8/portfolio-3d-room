import {
  ArrowRight,
  Camera,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  PORTFOLIO_CATEGORIES,
  PORTFOLIO_ITEMS,
  PortfolioCategory,
  PortfolioItem,
} from '../data/studioData';
import {
  filterPortfolioItems,
  getAdjacentPortfolioId,
  getPortfolioById,
} from '../utils/studioLogic';

interface PortfolioPanelProps {
  initialLightboxId: string | null;
  onClose: () => void;
  onBookStyle: (packageId: string, note: string) => void;
}

export function PortfolioPanel({
  initialLightboxId,
  onClose,
  onBookStyle,
}: PortfolioPanelProps) {
  const [category, setCategory] = useState<PortfolioCategory>('All');
  const [lightboxId, setLightboxId] = useState<string | null>(initialLightboxId);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (initialLightboxId) {
      setLightboxId(initialLightboxId);
    }
  }, [initialLightboxId]);

  const filteredItems = filterPortfolioItems(PORTFOLIO_ITEMS, category);
  const activePhoto = getPortfolioById(lightboxId);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightboxId) {
          setLightboxId(null);
        } else {
          onClose();
        }
      } else if (lightboxId && e.key === 'ArrowRight') {
        setLightboxId((curr) =>
          curr ? getAdjacentPortfolioId(PORTFOLIO_ITEMS, curr, 'next') : null,
        );
      } else if (lightboxId && e.key === 'ArrowLeft') {
        setLightboxId((curr) =>
          curr ? getAdjacentPortfolioId(PORTFOLIO_ITEMS, curr, 'prev') : null,
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxId, onClose]);

  const markImageFailed = (id: string) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  const renderPhotoSurface = (item: PortfolioItem, tall?: boolean) => {
    if (failedImages[item.id]) {
      return (
        <div
          className={`w-full ${tall ? 'h-full min-h-[260px]' : 'aspect-[4/3]'} flex flex-col items-center justify-center gap-2 bg-[#E5DEC9] dark:bg-[#1E2A31] text-[#5B5349] dark:text-[#A8B3BA] p-4 text-center`}
        >
          <Camera className="w-6 h-6 opacity-60" />
          <span className="font-display text-lg">{item.title}</span>
        </div>
      );
    }
    return (
      <img
        src={item.image}
        alt={`${item.title} — ${item.location}, Sri Lanka`}
        referrerPolicy="no-referrer"
        onError={() => markImageFailed(item.id)}
        className={`w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02] ${
          tall ? 'h-full max-h-[72vh] object-contain' : 'h-60 sm:h-64'
        }`}
      />
    );
  };

  return (
    <>
      {/* Monograph Drawer */}
      <aside
        role="dialog"
        aria-modal="false"
        aria-label="Portfolio Gallery"
        className="fixed top-14 sm:top-16 right-0 bottom-0 z-25 w-full max-w-3xl bg-[#F8F5EF] dark:bg-[#131B20] border-l border-[#2A2622]/12 dark:border-white/12 shadow-2xl flex flex-col"
      >
        {/* Header */}
        <div className="px-6 sm:px-8 pt-6 pb-5 border-b border-[#2A2622]/10 dark:border-white/10 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#6C6358] dark:text-[#9CA6AD]">
              Selected Monograph · Jaffna, Colombo, Galle &amp; Ella
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1A1815] dark:text-[#F5F1E8] tracking-tight">
              Sri Lanka Photography Archive
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Portfolio Gallery"
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#2A2622]/12 dark:border-white/12 text-[#3F3A34] dark:text-[#CBD3D8] hover:bg-[#EAE4D8] dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Category Filter Tabs (Functional segmented button bar) */}
        <div className="px-6 sm:px-8 py-4 border-b border-[#2A2622]/8 dark:border-white/8 flex items-center justify-between gap-4 flex-wrap">
          <div
            role="tablist"
            aria-label="Filter portfolio by category"
            className="flex items-center gap-1 p-1 rounded-xl bg-[#EAE4D8] dark:bg-[#1B252C] overflow-x-auto"
          >
            {PORTFOLIO_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[34px] ${
                    active
                      ? 'bg-[#F8F5EF] dark:bg-[#2A3740] text-[#1A1815] dark:text-[#F5F1E8] shadow-sm'
                      : 'text-[#5A534A] dark:text-[#A4AFB7] hover:text-[#1A1815] dark:hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-[#6B6258] dark:text-[#9AA4AC] tabular-nums">
            Showing {filteredItems.length} of {PORTFOLIO_ITEMS.length} plates
          </p>
        </div>

        {/* Masonry / Editorial Grid */}
        <div className="flex-1 overflow-y-auto studio-scroll px-6 sm:px-8 py-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {filteredItems.map((item) => (
              <article
                key={item.id}
                className="group flex flex-col bg-white dark:bg-[#19232A] rounded-2xl overflow-hidden border border-[#2A2622]/10 dark:border-white/10"
              >
                <button
                  type="button"
                  onClick={() => setLightboxId(item.id)}
                  aria-label={`Open full view of ${item.title}`}
                  className="relative overflow-hidden text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1B4332]"
                >
                  {renderPhotoSurface(item)}
                  <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium bg-[#141716]/85 text-[#F6F2EA] opacity-0 group-hover:opacity-100 transition-opacity">
                    <Maximize2 className="w-3 h-3" />
                    Inspect
                  </span>
                </button>

                <div className="p-4 flex flex-col gap-2">
                  <div className="flex items-center gap-1.5 text-xs text-[#6D6459] dark:text-[#9CA6AD]">
                    <span>{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{item.location}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{item.year}</span>
                  </div>
                  <h3 className="font-display text-xl font-semibold text-[#1A1815] dark:text-[#F5F1E8] leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#5B534A] dark:text-[#B1BAC1] leading-relaxed line-clamp-2">
                    {item.story}
                  </p>
                  <div className="pt-2 mt-auto border-t border-[#2A2622]/8 dark:border-white/8 flex items-center justify-between gap-2">
                    <span className="font-mono-tabular text-[11px] text-[#73695D] dark:text-[#8E9AA2] truncate">
                      {item.camera}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onBookStyle(
                          item.recommendedPackageId,
                          `Inspired by "${item.title}" (${item.location})`,
                        )
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B4332] dark:text-[#E0AE56] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Book Style</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </aside>

      {/* Fullscreen High-Res Lightbox */}
      {activePhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Photo lightbox: ${activePhoto.title}`}
          className="fixed inset-0 z-50 bg-[#0D1215]/95 flex flex-col"
        >
          {/* Lightbox Top Bar */}
          <div className="px-5 sm:px-8 py-4 flex items-center justify-between gap-4 border-b border-white/10">
            <div className="min-w-0">
              <p className="text-xs text-[#B5BEC4]">
                {activePhoto.category} · {activePhoto.location} · {activePhoto.year}
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#F6F2EA] truncate">
                {activePhoto.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setLightboxId(null)}
              aria-label="Close photo lightbox"
              className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-white/15 text-[#F6F2EA] hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Center Media + Prev/Next Controls */}
          <div className="flex-1 relative flex items-center justify-center px-4 sm:px-16 py-6 min-h-0">
            <button
              type="button"
              onClick={() =>
                setLightboxId(
                  getAdjacentPortfolioId(PORTFOLIO_ITEMS, activePhoto.id, 'prev'),
                )
              }
              aria-label="Previous photograph"
              className="absolute left-3 sm:left-6 z-10 inline-flex items-center justify-center w-11 h-11 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="max-w-4xl max-h-full flex items-center justify-center overflow-hidden rounded-xl">
              {renderPhotoSurface(activePhoto, true)}
            </div>

            <button
              type="button"
              onClick={() =>
                setLightboxId(
                  getAdjacentPortfolioId(PORTFOLIO_ITEMS, activePhoto.id, 'next'),
                )
              }
              aria-label="Next photograph"
              className="absolute right-3 sm:right-6 z-10 inline-flex items-center justify-center w-11 h-11 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Lightbox Footer Metadata & Direct Booking Action */}
          <div className="px-5 sm:px-8 py-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <p className="text-sm text-[#E4DFD4] leading-relaxed">
                {activePhoto.story}
              </p>
              <p className="font-mono-tabular text-xs text-[#9AA6AF]">
                {activePhoto.camera} · {activePhoto.lens} · {activePhoto.settings}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const pkgId = activePhoto.recommendedPackageId;
                const note = `Inspired by "${activePhoto.title}" (${activePhoto.location})`;
                setLightboxId(null);
                onBookStyle(pkgId, note);
              }}
              className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#C9963B] text-[#111513] hover:bg-[#DAA84E] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
            >
              Book This Style
            </button>
          </div>
        </div>
      )}
    </>
  );
}
