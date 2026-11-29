export type CommuteTransitMode =
  'metro' | 'electric_bus' | 'diesel_bus' | 'bicycle' | 'walking' | 'ev' | 'gas_car';

export interface CommuteModeProfile {
  speedKmH: number;
  breathingRateM3H: number;
  protectionFactor: number;
  co2KgPerKm: number;
  label: string;
}

export interface CommuteMetricsResult {
  mode: CommuteTransitMode;
  modeLabel: string;
  durationMinutes: number;
  distanceKm: number;
  pm25ExposureDoseUg: number;
  co2EmissionsKg: number;
  healthRiskRating: 'minimal' | 'low' | 'moderate' | 'severe';
  isRecommended: boolean;
  advisory: string;
}

const COMMUTE_CONFIGS: Record<CommuteTransitMode, CommuteModeProfile> = {
  metro: {
    speedKmH: 35,
    breathingRateM3H: 0.6,
    protectionFactor: 0.75,
    co2KgPerKm: 0.02,
    label: 'Underground Metro',
  },
  electric_bus: {
    speedKmH: 20,
    breathingRateM3H: 0.6,
    protectionFactor: 0.6,
    co2KgPerKm: 0.04,
    label: 'Electric City Bus',
  },
  diesel_bus: {
    speedKmH: 18,
    breathingRateM3H: 0.6,
    protectionFactor: 0.5,
    co2KgPerKm: 0.11,
    label: 'Diesel Transit Bus',
  },
  bicycle: {
    speedKmH: 15,
    breathingRateM3H: 2.2,
    protectionFactor: 0.0,
    co2KgPerKm: 0.0,
    label: 'Bicycle / E-Bike',
  },
  walking: {
    speedKmH: 5,
    breathingRateM3H: 1.2,
    protectionFactor: 0.0,
    co2KgPerKm: 0.0,
    label: 'Walking Pedestrian',
  },
  ev: {
    speedKmH: 25,
    breathingRateM3H: 0.5,
    protectionFactor: 0.85,
    co2KgPerKm: 0.05,
    label: 'Electric Vehicle (HEPA)',
  },
  gas_car: {
    speedKmH: 25,
    breathingRateM3H: 0.5,
    protectionFactor: 0.6,
    co2KgPerKm: 0.19,
    label: 'Gasoline Car',
  },
};

export function calculateExposureDose(
  pm25UgM3: number,
  durationHours: number,
  breathingRateM3H: number,
  protectionFactor = 0
): number {
  if (!Number.isFinite(pm25UgM3) || pm25UgM3 < 0) {
    throw new RangeError(`PM2.5 cannot be negative. Received: ${pm25UgM3}`);
  }
  if (!Number.isFinite(durationHours) || durationHours < 0) {
    throw new RangeError(`Duration cannot be negative. Received: ${durationHours}`);
  }
  if (!Number.isFinite(breathingRateM3H) || breathingRateM3H < 0) {
    throw new RangeError(`Breathing rate cannot be negative. Received: ${breathingRateM3H}`);
  }
  if (!Number.isFinite(protectionFactor) || protectionFactor < 0 || protectionFactor > 1) {
    throw new RangeError(
      `Protection factor must be between 0 and 1. Received: ${protectionFactor}`
    );
  }
  const dose = pm25UgM3 * durationHours * breathingRateM3H * (1 - protectionFactor);
  return Math.round(dose * 10) / 10;
}

function resolveRiskRating(dose: number): 'minimal' | 'low' | 'moderate' | 'severe' {
  if (dose > 60) return 'severe';
  if (dose > 30) return 'moderate';
  if (dose > 10) return 'low';
  return 'minimal';
}

function resolveCommuteAdvisory(mode: CommuteTransitMode, ambientAQI: number): string {
  if (ambientAQI > 200 && (mode === 'bicycle' || mode === 'walking')) {
    return 'HAZARD: Heavy exertion in stagnant smog causes deep lung deposition. Switch to Metro.';
  }
  if (ambientAQI > 150 && mode === 'metro') {
    return 'OPTIMAL: Underground rail bypasses outdoor inversion smog and heavy surface PM2.5.';
  }
  if (mode === 'gas_car') {
    return 'High vehicular emissions contribute to local street-canyon NO2. Choose shared transit.';
  }
  return 'Normal commute conditions. Monitor localized smog updates.';
}

export function calculateCommuteMetrics(
  distanceKm: number,
  mode: CommuteTransitMode,
  ambientAQI: number
): CommuteMetricsResult {
  if (!Number.isFinite(distanceKm) || distanceKm <= 0) {
    throw new RangeError(`Distance must be > 0. Received: ${distanceKm}`);
  }
  if (!Number.isFinite(ambientAQI) || ambientAQI < 0) {
    throw new RangeError(`AQI cannot be negative. Received: ${ambientAQI}`);
  }

  const pm25UgM3 = Math.max(5, (ambientAQI / 500) * 250);
  const cfg = COMMUTE_CONFIGS[mode];
  const durationHours = distanceKm / cfg.speedKmH;
  const durationMinutes = Math.max(1, Math.round(durationHours * 60));
  const dose = calculateExposureDose(
    pm25UgM3,
    durationHours,
    cfg.breathingRateM3H,
    cfg.protectionFactor
  );
  const co2 = Math.round(distanceKm * cfg.co2KgPerKm * 100) / 100;

  const isRecommended =
    (mode === 'metro' && ambientAQI > 100) ||
    (mode === 'bicycle' && ambientAQI <= 50) ||
    (mode === 'walking' && ambientAQI <= 50 && distanceKm <= 3) ||
    (mode === 'electric_bus' && ambientAQI > 50 && ambientAQI <= 150);

  return {
    mode,
    modeLabel: cfg.label,
    durationMinutes,
    distanceKm,
    pm25ExposureDoseUg: dose,
    co2EmissionsKg: co2,
    healthRiskRating: resolveRiskRating(dose),
    isRecommended,
    advisory: resolveCommuteAdvisory(mode, ambientAQI),
  };
}
