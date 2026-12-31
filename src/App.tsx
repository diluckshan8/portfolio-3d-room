import { useCallback, useEffect, useState } from 'react';
import { AboutPanel } from './components/AboutPanel';
import { BookingPanel } from './components/BookingPanel';
import { PackagesPanel } from './components/PackagesPanel';
import { PortfolioPanel } from './components/PortfolioPanel';
import { StudioBottomDock } from './components/StudioBottomDock';
import { StudioSceneCanvas } from './components/StudioSceneCanvas';
import { StudioTopBar } from './components/StudioTopBar';
import {
  CAMERA_PRESETS,
  CurrencyCode,
  LightingMode,
  PanelId,
  StationId,
} from './data/studioData';
import {
  loadSavedBookings,
  persistSavedBookings,
  SavedBooking,
} from './utils/studioLogic';

const PANEL_TO_STATION: Record<Exclude<PanelId, null>, StationId> = {
  portfolio: 'gallery-wall',
  packages: 'editing-desk',
  booking: 'studio-set',
  about: 'about-corner',
};

export default function App() {
  const [activeStation, setActiveStation] = useState<StationId>('overview');
  const [activePanel, setActivePanel] = useState<PanelId>(null);
  const [lightingMode, setLightingMode] = useState<LightingMode>('daylight');
  const [showLabels, setShowLabels] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [currency, setCurrency] = useState<CurrencyCode>('LKR');

  const [resetSignal, setResetSignal] = useState(0);
  const [flashSignal, setFlashSignal] = useState(0);

  const [initialLightboxId, setInitialLightboxId] = useState<string | null>(null);
  const [aboutTab, setAboutTab] = useState<'story' | 'bookings'>('story');

  const [bookingDraftPkgId, setBookingDraftPkgId] = useState('heritage-wedding');
  const [bookingDraftAddons, setBookingDraftAddons] = useState<string[]>([]);
  const [bookingDraftNote, setBookingDraftNote] = useState('');

  const [bookings, setBookings] = useState<SavedBooking[]>(() => loadSavedBookings());

  // Sync Tailwind v4 dark class with 3D Studio Night lighting mode
  useEffect(() => {
    const rootEl = document.documentElement;
    if (lightingMode === 'night') {
      rootEl.classList.add('dark');
    } else {
      rootEl.classList.remove('dark');
    }
  }, [lightingMode]);

  // Global keyboard shortcuts (H = toggle bottom dock, Escape = return to room overview)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (isTyping) return;

      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      } else if (e.key === 'Escape' && activePanel && activePanel !== 'portfolio') {
        setActivePanel(null);
        setActiveStation('overview');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePanel]);

  const handleSelectOverview = useCallback(() => {
    setActivePanel(null);
    setInitialLightboxId(null);
    setActiveStation('overview');
    setResetSignal((n) => n + 1);
  }, []);

  const handleOpenPanel = useCallback((panel: Exclude<PanelId, null>) => {
    setInitialLightboxId(null);
    if (panel === 'about') {
      setAboutTab('story');
    }
    setActivePanel(panel);
    setActiveStation(PANEL_TO_STATION[panel]);
  }, []);

  const handleSelectStationFrom3D = useCallback(
    (stationId: StationId, portfolioItemId?: string) => {
      setActiveStation(stationId);
      const preset = CAMERA_PRESETS[stationId];
      if (stationId === 'overview') {
        setActivePanel(null);
        setInitialLightboxId(null);
        setResetSignal((n) => n + 1);
        return;
      }
      if (stationId === 'gallery-wall') {
        setInitialLightboxId(portfolioItemId ?? null);
        setActivePanel('portfolio');
      } else if (preset.opensPanel) {
        if (preset.opensPanel === 'about') setAboutTab('story');
        setActivePanel(preset.opensPanel);
      }
    },
    [],
  );

  const handleClosePanel = useCallback(() => {
    setActivePanel(null);
    setInitialLightboxId(null);
    setActiveStation('overview');
  }, []);

  const handleBookFromPortfolio = useCallback((packageId: string, note: string) => {
    setBookingDraftPkgId(packageId);
    setBookingDraftNote(note);
    setActivePanel('booking');
    setActiveStation('studio-set');
  }, []);

  const handleBookFromPackages = useCallback(
    (packageId: string, addonIds: string[]) => {
      setBookingDraftPkgId(packageId);
      setBookingDraftAddons(addonIds);
      setActivePanel('booking');
      setActiveStation('studio-set');
    },
    [],
  );

  const handleBookingCreated = useCallback((newBooking: SavedBooking) => {
    setBookings((prev) => {
      const next = [newBooking, ...prev];
      persistSavedBookings(next);
      return next;
    });
    setFlashSignal((n) => n + 1);
  }, []);

  const handleDeleteBooking = useCallback((reference: string) => {
    setBookings((prev) => {
      const next = prev.filter((item) => item.reference !== reference);
      persistSavedBookings(next);
      return next;
    });
  }, []);

  const handleOpenSavedBookings = useCallback(() => {
    setAboutTab('bookings');
    setActivePanel('about');
    setActiveStation('about-corner');
  }, []);

  return (
    <div
      className="relative w-full h-full overflow-hidden bg-[#E8E1D4] dark:bg-[#10171C] text-[#1A1815] dark:text-[#F5F1E8]"
      data-active-panel={activePanel ?? 'none'}
      data-bookings-count={bookings.length}
    >
      {/* Clean 3-Zone Top Navigation Bar */}
      <StudioTopBar
        activePanel={activePanel}
        onSelectOverview={handleSelectOverview}
        onOpenPanel={handleOpenPanel}
      />

      {/* Full-Viewport Interactive 3D Sri Lankan Studio Diorama */}
      <main className="w-full h-full">
        <h1 className="sr-only">
          Palmyrah Dreams Studio — Interactive 3D Photography Atelier in Sri Lanka
        </h1>
        <StudioSceneCanvas
          activeStation={activeStation}
          lightingMode={lightingMode}
          showLabels={showLabels && !activePanel}
          resetSignal={resetSignal}
          flashSignal={flashSignal}
          onSelectStation={handleSelectStationFrom3D}
        />
      </main>

      {/* Collapsible Bottom Control Dock (Zero Center Occlusion) */}
      {!activePanel && (
        <StudioBottomDock
          activeStation={activeStation}
          lightingMode={lightingMode}
          showLabels={showLabels}
          collapsed={dockCollapsed}
          bookingsCount={bookings.length}
          onToggleCollapse={() => setDockCollapsed((prev) => !prev)}
          onSelectStation={(stationId) => handleSelectStationFrom3D(stationId)}
          onToggleLighting={() =>
            setLightingMode((prev) => (prev === 'daylight' ? 'night' : 'daylight'))
          }
          onToggleLabels={() => setShowLabels((prev) => !prev)}
          onResetView={handleSelectOverview}
          onTriggerFlash={() => setFlashSignal((n) => n + 1)}
          onOpenSavedBookings={handleOpenSavedBookings}
        />
      )}

      {/* Contextual Interactive Drawers */}
      {activePanel === 'portfolio' && (
        <PortfolioPanel
          initialLightboxId={initialLightboxId}
          onClose={handleClosePanel}
          onBookStyle={handleBookFromPortfolio}
        />
      )}

      {activePanel === 'packages' && (
        <PackagesPanel
          currency={currency}
          onCurrencyChange={setCurrency}
          onClose={handleClosePanel}
          onSelectPackageForBooking={handleBookFromPackages}
        />
      )}

      {activePanel === 'booking' && (
        <BookingPanel
          initialPackageId={bookingDraftPkgId}
          initialAddonIds={bookingDraftAddons}
          initialNote={bookingDraftNote}
          currency={currency}
          onCurrencyChange={setCurrency}
          onClose={handleClosePanel}
          onBookingCreated={handleBookingCreated}
          onOpenMyBookings={handleOpenSavedBookings}
        />
      )}

      {activePanel === 'about' && (
        <AboutPanel
          initialTab={aboutTab}
          bookings={bookings}
          currency={currency}
          onClose={handleClosePanel}
          onDeleteBooking={handleDeleteBooking}
          onStartBooking={() => handleOpenPanel('booking')}
        />
      )}
    </div>
  );
}
