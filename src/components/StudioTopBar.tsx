import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { PanelId } from '../data/studioData';

interface StudioTopBarProps {
  activePanel: PanelId;
  onSelectOverview: () => void;
  onOpenPanel: (panel: Exclude<PanelId, null>) => void;
}

export function StudioTopBar({
  activePanel,
  onSelectOverview,
  onOpenPanel,
}: StudioTopBarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: Array<{ label: string; panel: PanelId }> = [
    { label: 'Studio', panel: null },
    { label: 'Portfolio', panel: 'portfolio' },
    { label: 'Packages', panel: 'packages' },
    { label: 'About', panel: 'about' },
  ];

  const handleNavClick = (panel: PanelId) => {
    setMobileMenuOpen(false);
    if (panel === null) {
      onSelectOverview();
    } else {
      onOpenPanel(panel);
    }
  };

  return (
    <header className="fixed top-0 inset-x-0 z-30 bg-[#F7F4EE]/95 dark:bg-[#131B20]/95 border-b border-[#2A2622]/10 dark:border-white/10">
      <div className="max-w-[1440px] mx-auto h-14 sm:h-16 px-4 sm:px-8 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={onSelectOverview}
          className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#1A1815] dark:text-[#F5F1E8] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B4332] dark:focus-visible:outline-[#D4A553]"
        >
          Palmyrah Dreams Studio
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Primary studio navigation"
          className="hidden md:flex items-center gap-7"
        >
          {navItems.map((item) => {
            const isActive = activePanel === item.panel;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNavClick(item.panel)}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B4332] dark:focus-visible:outline-[#D4A553] ${
                  isActive
                    ? 'text-[#1B4332] dark:text-[#E5B869]'
                    : 'text-[#5A534A] dark:text-[#B3BCC2] hover:text-[#1A1815] dark:hover:text-[#F5F1E8]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-[#1B4332] dark:bg-[#E5B869]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action (+ mobile menu toggle on small screens) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenPanel('booking');
            }}
            className="px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-[#1B4332] text-[#FAF8F3] hover:bg-[#143326] dark:bg-[#C9963B] dark:text-[#121614] dark:hover:bg-[#D9A74D] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] dark:focus-visible:outline-[#E5B869]"
          >
            Book a Session
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#1A1815] dark:text-[#F5F1E8] hover:bg-[#2A2622]/6 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Compact mobile navigation menu */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile studio navigation"
          className="md:hidden px-4 pb-4 pt-2 border-t border-[#2A2622]/10 dark:border-white/10 bg-[#F7F4EE] dark:bg-[#131B20] flex flex-wrap gap-2"
        >
          {navItems.map((item) => {
            const isActive = activePanel === item.panel;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNavClick(item.panel)}
                className={`px-3.5 py-2 text-sm font-medium rounded-lg whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer ${
                  isActive
                    ? 'bg-[#1B4332]/12 text-[#1B4332] dark:bg-[#C9963B]/20 dark:text-[#E5B869]'
                    : 'text-[#4B443C] dark:text-[#CBD3D8] hover:bg-[#2A2622]/6 dark:hover:bg-white/8'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
