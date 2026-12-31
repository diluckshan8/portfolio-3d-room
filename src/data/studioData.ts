export type PortfolioCategory =
  | 'All'
  | 'Weddings'
  | 'Coastal & Travel'
  | 'Portraits'
  | 'Architecture';

export type StationId =
  | 'overview'
  | 'gallery-wall'
  | 'studio-set'
  | 'editing-desk'
  | 'about-corner';

export type PanelId = 'portfolio' | 'packages' | 'booking' | 'about' | null;

export type LightingMode = 'daylight' | 'night';

export type CurrencyCode = 'LKR' | 'USD';

export interface PortfolioItem {
  id: string;
  title: string;
  category: Exclude<PortfolioCategory, 'All'>;
  location: string;
  year: string;
  image: string;
  aspect: '4:3' | '3:4';
  camera: string;
  lens: string;
  settings: string;
  story: string;
  recommendedPackageId: string;
  frameWallSlot: {
    x: number;
    y: number;
    w: number;
    h: number;
  };
}

export interface StudioPackage {
  id: string;
  name: string;
  tagline: string;
  duration: string;
  deliverables: string;
  priceLkr: number;
  priceUsd: number;
  idealFor: string;
  highlights: string[];
  featured?: boolean;
}

export interface BookingAddon {
  id: string;
  label: string;
  detail: string;
  priceLkr: number;
  priceUsd: number;
}

export interface StudioLocationOption {
  id: string;
  name: string;
  region: string;
  travelNote: string;
}

export interface Testimonial {
  id: string;
  quote: string;
  name: string;
  role: string;
  location: string;
  outcome: string;
}

export interface CameraPreset {
  id: StationId;
  label: string;
  shortLabel: string;
  hint: string;
  opensPanel: PanelId;
  position: [number, number, number];
  target: [number, number, number];
}

export const PORTFOLIO_CATEGORIES: PortfolioCategory[] = [
  'All',
  'Weddings',
  'Coastal & Travel',
  'Portraits',
  'Architecture',
];

export const PORTFOLIO_ITEMS: PortfolioItem[] = [
  {
    id: 'jaffna-lagoon-palmyrah',
    title: 'Palmyrah Dusk over Jaffna Lagoon',
    category: 'Coastal & Travel',
    location: 'Mandaitivu Causeway, Jaffna',
    year: '2026',
    image: '/src/assets/images/jaffna_palmyrah_golden_hour_1798694334907.jpg',
    aspect: '4:3',
    camera: 'Hasselblad X2D 100C',
    lens: 'XCD 55mm f/2.5V',
    settings: 'f/5.6 · 1/250s · ISO 64',
    story:
      'Captured twenty minutes before sunset along the quiet northern lagoon where palmyrah silhouettes mirror across brackish tidal flats.',
    recommendedPackageId: 'coastal-editorial',
    frameWallSlot: { x: -2.02, y: 2.32, w: 0.98, h: 0.74 },
  },
  {
    id: 'kandyan-courtyard-bride',
    title: 'Ivory & Gold Kandyan Morning',
    category: 'Weddings',
    location: 'Cinnamon Gardens, Colombo',
    year: '2026',
    image: '/src/assets/images/kandyan_bridal_editorial_1798694332360.jpg',
    aspect: '3:4',
    camera: 'Leica SL3',
    lens: 'APO-Summicron 50mm f/2',
    settings: 'f/2.2 · 1/500s · ISO 100',
    story:
      'Quiet bridal portraiture beneath hand-carved teak columns before the Poruwa ceremony, letting natural courtyard bounce illuminate handloom gold zari.',
    recommendedPackageId: 'heritage-wedding',
    frameWallSlot: { x: -0.92, y: 2.36, w: 0.74, h: 0.98 },
  },
  {
    id: 'galle-fort-ramparts',
    title: 'Salt Wind along Galle Ramparts',
    category: 'Weddings',
    location: 'Galle Dutch Fort, Southern Province',
    year: '2026',
    image: '/src/assets/images/galle_fort_couple_sunset_1798694335293.jpg',
    aspect: '4:3',
    camera: 'Hasselblad X2D 100C',
    lens: 'XCD 38mm f/2.5V',
    settings: 'f/2.8 · 1/800s · ISO 100',
    story:
      'Barefoot sunset elopement stroll overlooking the lighthouse and coral ramparts as the Indian Ocean monsoon swells turned warm amber.',
    recommendedPackageId: 'elopement-hill-coast',
    frameWallSlot: { x: 0.16, y: 2.32, w: 0.98, h: 0.74 },
  },
  {
    id: 'ella-sunrise-tea-mist',
    title: 'First Light Across Uva Estates',
    category: 'Coastal & Travel',
    location: 'Ella Ridge, Badulla District',
    year: '2025',
    image: '/src/assets/images/ella_tea_mist_editorial_1798694334942.jpg',
    aspect: '3:4',
    camera: 'Fujifilm GFX 100 II',
    lens: 'GF 45-100mm f/4',
    settings: 'f/8.0 · 1/320s · ISO 160',
    story:
      'Commissioned monograph series documenting morning tea pluckers moving through valley mist across the central highlands.',
    recommendedPackageId: 'elopement-hill-coast',
    frameWallSlot: { x: -2.02, y: 1.32, w: 0.72, h: 0.94 },
  },
  {
    id: 'colombo-bawa-pavilion',
    title: 'Monsoon Light & Louvered Teak',
    category: 'Architecture',
    location: 'Ward Place, Colombo 07',
    year: '2026',
    image: '/src/assets/images/colombo_architecture_studio_1798694336204.jpg',
    aspect: '4:3',
    camera: 'Hasselblad X2D 100C',
    lens: 'XCD 28mm f/4P',
    settings: 'f/9.0 · 1/60s · ISO 64',
    story:
      'Architectural study of a tropical modernist courtyard residence where reflection water and louvered teak shutters choreograph afternoon light.',
    recommendedPackageId: 'architecture-hospitality',
    frameWallSlot: { x: -0.92, y: 1.28, w: 0.96, h: 0.72 },
  },
  {
    id: 'jaffna-classical-artist',
    title: 'Courtyard Rhythm in Crimson Silk',
    category: 'Portraits',
    location: 'Nallur Heritage Quarter, Jaffna',
    year: '2026',
    image: '/src/assets/images/jaffna_cultural_portrait_1798694337038.jpg',
    aspect: '3:4',
    camera: 'Hasselblad X2D 100C',
    lens: 'XCD 90mm f/2.5V',
    settings: 'f/2.5 · 1/640s · ISO 100',
    story:
      'Fine-art studio & courtyard portrait series celebrating northern Sri Lankan classical Bharatanatyam performance and archival handloom silk.',
    recommendedPackageId: 'coastal-editorial',
    frameWallSlot: { x: 0.16, y: 1.32, w: 0.72, h: 0.94 },
  },
];

export const STUDIO_PACKAGES: StudioPackage[] = [
  {
    id: 'coastal-editorial',
    name: 'Atelier & Portrait Session',
    tagline: 'Intimate portrait, brand, or cultural editorial in our Jaffna studio or coastal outdoors.',
    duration: '2.5 hours',
    deliverables: '45 retouched high-res frames · 5 museum cotton prints',
    priceLkr: 65000,
    priceUsd: 215,
    idealFor: 'Solo portraits, classical artists, couples & boutique founders',
    highlights: [
      'Full access to our Jaffna daylight cyclorama & rattan styling set',
      'Pre-shoot wardrobe & palette consultation',
      '7-day private online monograph gallery',
    ],
  },
  {
    id: 'heritage-wedding',
    name: 'Sri Lankan Heritage Wedding',
    tagline: 'Full-day documentary & fine-art coverage for Hindu, Kandyan, or Coastal weddings.',
    duration: '12 hours · 2 photographers',
    deliverables: '650+ curated frames · 40-page linen heirloom album',
    priceLkr: 345000,
    priceUsd: 1150,
    idealFor: 'Full-day wedding ceremonies in Jaffna, Colombo, Kandy & Galle',
    highlights: [
      'Lead photographer + second documentary storyteller',
      'Complimentary 90-minute pre-wedding engagement session',
      'Hand-bound Jaffna teak keepsake print box with USB & 30 prints',
    ],
    featured: true,
  },
  {
    id: 'elopement-hill-coast',
    name: 'Island Elopement & Travel Story',
    tagline: 'Editorial couple & destination coverage across Galle Fort, Ella, Mirissa, or Sigiriya.',
    duration: '6 hours · Golden hour + sunrise',
    deliverables: '240 curated frames · 48-hour preview set',
    priceLkr: 185000,
    priceUsd: 620,
    idealFor: 'Destination couples, proposals & anniversary retreats',
    highlights: [
      'Location scouting across Southern coast or Central highlands',
      'Medium-format digital + optional 120mm analog film',
      'Full print rights & private client download vault',
    ],
  },
  {
    id: 'architecture-hospitality',
    name: 'Architecture & Boutique Villa',
    tagline: 'Daylight-choreographed editorial photography for villas, hotels, and architects.',
    duration: 'Full day · Dawn to twilight',
    deliverables: '40 architectural plates · Commercial licensing',
    priceLkr: 210000,
    priceUsd: 700,
    idealFor: 'Tropical modernist villas, boutique resorts & interior studios',
    highlights: [
      'Sun-path scheduling for crisp louver & twilight pool frames',
      'Tilt-shift perspective correction & color-calibrated grading',
      'Global editorial & hospitality booking license',
    ],
  },
];

export const BOOKING_ADDONS: BookingAddon[] = [
  {
    id: 'medium-format-film',
    label: '120mm Medium-Format Film Roll',
    detail: '2 rolls of Kodak Portra 400 hand-scanned',
    priceLkr: 28000,
    priceUsd: 95,
  },
  {
    id: 'aerial-drone',
    label: 'CAASL-Licensed Aerial Cinema & Stills',
    detail: '15 high-res coastal or estate aerial plates',
    priceLkr: 42000,
    priceUsd: 140,
  },
  {
    id: 'teak-album',
    label: 'Palmyrah & Teak Archival Box',
    detail: 'Handcrafted northern timber box with 25 cotton rag prints',
    priceLkr: 36000,
    priceUsd: 120,
  },
  {
    id: 'express-48h',
    label: 'Express 48-Hour Gallery Delivery',
    detail: 'Priority color grading for press or family sharing',
    priceLkr: 24000,
    priceUsd: 80,
  },
];

export const STUDIO_LOCATIONS: StudioLocationOption[] = [
  {
    id: 'jaffna-atelier',
    name: 'Palmyrah Dreams Atelier — Jaffna',
    region: 'Northern Province',
    travelNote: 'Flagship daylight studio near Nallur · No travel fee',
  },
  {
    id: 'colombo-studio',
    name: 'Colombo 07 Courtyard & On-Location',
    region: 'Western Province',
    travelNote: 'Bi-weekly Colombo dates · Included in wedding packages',
  },
  {
    id: 'galle-south',
    name: 'Galle Fort & Southern Coast',
    region: 'Southern Province',
    travelNote: 'Ramparts, Bentota, Ahungalla & Mirissa coastal sets',
  },
  {
    id: 'ella-kandy',
    name: 'Kandy, Ella & Central Highlands',
    region: 'Central & Uva Provinces',
    travelNote: 'Tea estates, misty ridges & heritage walauwas',
  },
  {
    id: 'trinco-east',
    name: 'Trincomalee & East Coast Lagoons',
    region: 'Eastern Province',
    travelNote: 'Sunrise shores, Nilaveli & Pasikudah',
  },
];

export const STUDIO_TIME_SLOTS = [
  '06:00 AM — Golden Sunrise Light',
  '09:30 AM — Morning Studio Daylight',
  '02:00 PM — Afternoon Editorial Set',
  '04:30 PM — Golden Hour & Twilight',
];

export const STUDIO_TESTIMONIALS: Testimonial[] = [
  {
    id: 't1',
    quote:
      'We wanted our Jaffna and Colombo wedding celebrations to feel timeless rather than overly staged. Every gallery plate looks like a museum monograph, and our family still gathers around the teak print box.',
    name: 'Aishwarya & Praveen Sivarajah',
    role: 'Hindu & Kandyan Wedding Clients',
    location: 'Jaffna & Colombo',
    outcome: 'Delivered 710 frames + archival album in 14 days',
  },
  {
    id: 't2',
    quote:
      'After Palmyrah Dreams photographed our restored Galle Fort villa across dawn and twilight, direct international suite bookings rose 42% over the following dry season.',
    name: 'Rohan De Silva',
    role: 'Principal Architect, Fort Courtyard Collective',
    location: 'Galle Fort',
    outcome: '+42% direct villa inquiries across 6 months',
  },
  {
    id: 't3',
    quote:
      'The daylight studio feels calm and unhurried—like stepping into a Bawa pavilion. My classical dance portfolio was featured in two international arts journals within a month.',
    name: 'Meenakshi Kailasanathan',
    role: 'Bharatanatyam Artist & Choreographer',
    location: 'Nallur, Jaffna',
    outcome: 'Published in 2 international cultural magazines',
  },
];

export const STUDIO_EQUIPMENT = [
  { category: 'Medium Format', item: 'Hasselblad X2D 100C · XCD 28mm, 55mm & 90mm V-Series' },
  { category: 'Reportage', item: 'Leica SL3 · APO-Summicron 50mm f/2 & 35mm f/2' },
  { category: 'Analog Film', item: 'Mamiya 7 II 6x7 Rangefinder · Kodak Portra 120' },
  { category: 'Lighting', item: 'Profoto Pro-D3 Strobes · Deep Octa & Natural Teak Diffusers' },
];

export const CAMERA_PRESETS: Record<StationId, CameraPreset> = {
  overview: {
    id: 'overview',
    label: 'Studio Overview',
    shortLabel: 'Overview',
    hint: 'Orbit or click any station in the room to explore',
    opensPanel: null,
    position: [8.8, 7.2, 8.8],
    target: [0, 1.15, 0],
  },
  'gallery-wall': {
    id: 'gallery-wall',
    label: 'Framed Gallery Wall',
    shortLabel: 'Gallery Wall',
    hint: 'Inspect fine-art prints from Jaffna, Colombo, Galle & Ella',
    opensPanel: 'portfolio',
    position: [-0.45, 2.35, 3.65],
    target: [-0.55, 1.85, -2.85],
  },
  'studio-set': {
    id: 'studio-set',
    label: 'Portrait Cyclorama & Camera',
    shortLabel: 'Portrait Set',
    hint: 'Step onto the cyclorama set & book your studio or island shoot',
    opensPanel: 'booking',
    position: [4.8, 3.1, 4.7],
    target: [1.35, 1.25, -0.35],
  },
  'editing-desk': {
    id: 'editing-desk',
    label: 'Color-Grading Desk',
    shortLabel: 'Editing Desk',
    hint: 'Review photography collections, deliverables & transparent rates',
    opensPanel: 'packages',
    position: [2.85, 2.65, 4.35],
    target: [-1.75, 1.05, 1.45],
  },
  'about-corner': {
    id: 'about-corner',
    label: 'Palmyrah Archive & Palm',
    shortLabel: 'Studio Story',
    hint: 'Meet the atelier team, gear list, client stories & saved bookings',
    opensPanel: 'about',
    position: [4.6, 2.95, 5.1],
    target: [-2.15, 1.25, -1.75],
  },
};

export const INTERACTIVE_STATIONS: StationId[] = [
  'overview',
  'gallery-wall',
  'studio-set',
  'editing-desk',
  'about-corner',
];
