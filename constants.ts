// API base URL – leave empty to edit later (or use VITE_API_URL env variable)
export const API_BASE_URL = 'https://twin-recognition.loca.lt';

// Theme colors (matching the mobile app)
export const COLORS = {
   background: '#0F0F0F',
   foreground: '#FFFFFF',
   mutedForeground: '#8E8E93',
   primary: '#0A84FF',       // Subject A accent
   accent: '#FF9F0A',        // Subject B accent
   success: '#30D158',
   warning: '#FFD60A',
   destructive: '#FF453A',
   muted: '#3A3A3C',
   border: '#2C2C2E',
   card: '#1C1C1E',
   radius: '14px',
} as const;

// Default thresholds (overwritten by /health if server is live)
export const DEFAULT_THRESHOLDS = {
   TH_SAME: 0.75,
   TH_TWIN: 0.55,
} as const;

// Local storage key for history
export const HISTORY_KEY = 'twin_history';