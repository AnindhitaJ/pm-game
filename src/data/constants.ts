import type { LocationId, PMMetricKey, PMMetrics } from '../types/game';

export const START_DAY = 1;
export const START_TIME = '07:00';
export const END_TIME = '22:00';
export const INITIAL_LOCATION: LocationId = 'harmoni_residence';

export const LOCATION_LABELS: Record<LocationId, string> = {
  harmoni_residence: 'Harmoni Residence',
  business_district: 'Kataloka Digital — Business District',
  meeting_room: 'Ruang Rapat — Kataloka Digital',
  warung_lunch: 'Warung & Kedai Kopi Arunika',
  city_street: 'Arunika Street — Malam',
};

export const INITIAL_PM_METRICS: PMMetrics = {
  productQuality: 40,
  teamTrust: 35,
  stakeholderTrust: 35,
  deliveryProgress: 0,
  companyPerformance: 40,
  playerReputation: 30,
};

export const PM_METRIC_LABELS: Record<PMMetricKey, string> = {
  productQuality: 'Product Quality',
  teamTrust: 'Team Trust',
  stakeholderTrust: 'Stakeholder Trust',
  deliveryProgress: 'Delivery Progress',
  companyPerformance: 'Company Performance',
  playerReputation: 'Player Reputation',
};

export const ASSET_BIBLE_COLORS = {
  royalPurple: '#7252A5',
  lavender: '#A88BCB',
  softLilac: '#E8DDF3',
  warmCream: '#FFF5E8',
  dustyPink: '#E8B8C6',
  softBlue: '#A8C5D5',
  warmBrown: '#A77E62',
  charcoal: '#55505D',
} as const;
