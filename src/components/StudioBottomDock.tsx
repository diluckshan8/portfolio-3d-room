import {
  Camera,
  ChevronDown,
  ChevronUp,
  MapPin,
  Moon,
  RotateCcw,
  Sun,
} from 'lucide-react';
import {
  CAMERA_PRESETS,
  INTERACTIVE_STATIONS,
  LightingMode,
  StationId,
} from '../data/studioData';

interface StudioBottomDockProps {
  activeStation: StationId;
  lightingMode: LightingMode;
  showLabels: boolean;
  collapsed: boolean;
  bookingsCount: number;
  onToggleCollapse: () => void;
  onSelectStation: (stationId: StationId) => void;
  onToggleLighting: () => void;
  onToggleLabels: () => void;
  onResetView: () => void;
  onTriggerFlash: () => void;
  onOpenSavedBookings: () => void;
}

export function StudioBottomDock({
  activeStation,
  lightingMode,
  showLabels,
  collapsed,
  bookingsCount,
  onToggleCollapse,
  onSelectStation,
  onToggleLighting,
  onToggleLabels,
  onResetView,
  onTriggerFlash,
  onOpenSavedBookings,
}: StudioBottomDockProps) {
  const activePreset = CAMERA_PRESETS[activeStation];

  return (
    <div
      className="fixed bottom-3 sm:bottom-5 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center max-w-[min(980px,95vw)] w-max pointer-events-none"
      aria-label="3D Studio Controls"
    >
      {/* Collapse / Expand toggle handle */}
      <button
        type="button"
        onClick={onToggleCollapse}
        aria-expanded={!collapsed}
        aria-label={collapsed ? 'Show studio controls' : 'Hide studio controls'}
        className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium bg-[#F7F4EE]/95 dark:bg-[#151E24]/95 text-[#49423A] dark:text-[#C5CDD3] border border-[#2A2622]/12 dark:border-white/12 shadow-sm hover:text-[#1A1815] dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap"
      >
        {collapsed ? (
          <>
            <ChevronUp className="w-3.5 h-3.5" />
            <span>Show Controls</span>
          </>
        ) : (
          <>
            <ChevronDown className="w-3.5 h-3.5" />
            <span>Hide Controls</span>
          </>
        )}
      </button>

      {/* Collapsible Unified Horizontal Dock (solid surface, zero backdrop-blur over WebGL) */}
      <div
        className={`pointer-events-auto transition-all duration-200 ease-out origin-bottom ${
          collapsed
            ? 'opacity-0 translate-y-4 pointer-events-none h-0 overflow-hidden'
            : 'opacity-100 translate-y-0'
        }`}
      >
        <div className="bg-[#F7F4EE]/96 dark:bg-[#141D23]/96 border border-[#2A2622]/14 dark:border-white/12 rounded-2xl shadow-xl px-3 sm:px-4 py-2.5 flex flex-col gap-2">
          {/* Quiet single-line guidance caption */}
          <div className="hidden sm:flex items-center justify-between gap-4 px-1 text-[11px] text-[#665E54] dark:text-[#9FA9B0]">
            <span className="truncate">
              {activePreset.label} · {activePreset.hint}
            </span>
            <span className="whitespace-nowrap shrink-0">
              Drag to orbit · Scroll to zoom
            </span>
          </div>

          {/* Primary interactive controls row */}
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto max-w-[90vw] studio-scroll">
            {/* Station Camera Focus Buttons */}
            <div
              role="group"
              aria-label="Studio camera stations"
              className="flex items-center gap-1 bg-[#EAE4D8] dark:bg-[#1D2830] p-1 rounded-xl shrink-0"
            >
              {INTERACTIVE_STATIONS.map((stationId) => {
                const preset = CAMERA_PRESETS[stationId];
                const isActive = activeStation === stationId;
                return (
                  <button
                    key={stationId}
                    type="button"
                    onClick={() => onSelectStation(stationId)}
                    className={`px-2.5 sm:px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[34px] ${
                      isActive
                        ? 'bg-[#1B4332] text-[#FAF8F3] dark:bg-[#C9963B] dark:text-[#121614] shadow-sm'
                        : 'text-[#4B443C] dark:text-[#C4CCD2] hover:text-[#1A1815] dark:hover:text-white'
                    }`}
                  >
                    {preset.shortLabel}
                  </button>
                );
              })}
            </div>

            <div
              aria-hidden="true"
              className="h-6 w-px bg-[#2A2622]/12 dark:bg-white/12 shrink-0"
            />

            {/* Lighting Mode Toggle (Jaffna Sun <-> Studio Night) */}
            <button
              type="button"
              onClick={onToggleLighting}
              aria-label={
                lightingMode === 'daylight'
                  ? 'Switch to Studio Night lighting'
                  : 'Switch to Jaffna Sun daylight'
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#2A2622]/14 dark:border-white/14 bg-white dark:bg-[#1B262E] text-[#24201C] dark:text-[#EDE8DD] hover:bg-[#EFEAE0] dark:hover:bg-[#23313B] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px]"
            >
              {lightingMode === 'daylight' ? (
                <>
                  <Moon className="w-3.5 h-3.5 text-[#1B4332]" />
                  <span>Studio Night</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5 text-[#E0AE56]" />
                  <span>Jaffna Sun</span>
                </>
              )}
            </button>

            {/* Spatial 3D Room Pins Toggle */}
            <button
              type="button"
              onClick={onToggleLabels}
              aria-pressed={showLabels}
              aria-label={showLabels ? 'Hide 3D room pins' : 'Show 3D room pins'}
              title="Toggle 3D station callout pins"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] ${
                showLabels
                  ? 'border-[#1B4332] bg-[#1B4332] text-[#FAF8F3] dark:border-[#C9963B] dark:bg-[#C9963B] dark:text-[#121614]'
                  : 'border-[#2A2622]/14 dark:border-white/14 bg-white dark:bg-[#1B262E] text-[#24201C] dark:text-[#EDE8DD] hover:bg-[#EFEAE0] dark:hover:bg-[#23313B]'
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Room Pins</span>
            </button>

            {/* Interactive Studio Strobe Flash Trigger */}
            <button
              type="button"
              onClick={onTriggerFlash}
              aria-label="Test studio softbox flash"
              title="Fire studio softbox strobe"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#2A2622]/14 dark:border-white/14 bg-white dark:bg-[#1B262E] text-[#24201C] dark:text-[#EDE8DD] hover:bg-[#EFEAE0] dark:hover:bg-[#23313B] transition-colors shrink-0 cursor-pointer"
            >
              <Camera className="w-4 h-4" />
            </button>

            {/* Reset Orbit Camera */}
            <button
              type="button"
              onClick={onResetView}
              aria-label="Reset camera view"
              title="Reset studio camera"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#2A2622]/14 dark:border-white/14 bg-white dark:bg-[#1B262E] text-[#24201C] dark:text-[#EDE8DD] hover:bg-[#EFEAE0] dark:hover:bg-[#23313B] transition-colors shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            {/* Saved Bookings Quick Access (when bookings exist) */}
            {bookingsCount > 0 && (
              <button
                type="button"
                onClick={onOpenSavedBookings}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#1B4332]/12 text-[#1B4332] dark:bg-[#C9963B]/20 dark:text-[#E5B869] hover:bg-[#1B4332]/18 dark:hover:bg-[#C9963B]/30 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] tabular-nums"
              >
                My Bookings ({bookingsCount})
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
