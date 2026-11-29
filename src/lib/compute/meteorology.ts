export interface InversionRiskResult {
  isInversion: boolean;
  severity: 'none' | 'moderate' | 'severe';
  lapseRateC: number;
  rationale: string;
}

export function evaluateInversionRisk(
  tempGroundC: number,
  tempUpperC: number,
  windSpeedKmh: number
): InversionRiskResult {
  if (
    !Number.isFinite(tempGroundC) ||
    !Number.isFinite(tempUpperC) ||
    !Number.isFinite(windSpeedKmh)
  ) {
    throw new RangeError('Meteorological temperature and wind values must be finite numbers.');
  }

  const lapseRateC = Math.round((tempUpperC - tempGroundC) * 10) / 10;

  if (lapseRateC > 2.0 && windSpeedKmh < 6) {
    return {
      isInversion: true,
      severity: 'severe',
      lapseRateC,
      rationale: `Strong thermal cap (+${lapseRateC.toFixed(1)}°C aloft) and stagnant winds (${windSpeedKmh} km/h) trap pollutants in the ground breathing zone. Keep windows sealed.`,
    };
  }

  if (lapseRateC > 0 && windSpeedKmh < 12) {
    return {
      isInversion: true,
      severity: 'moderate',
      lapseRateC,
      rationale: `Mild thermal inversion (+${lapseRateC.toFixed(1)}°C aloft) with calm winds (${windSpeedKmh} km/h). Expect elevated morning particulate concentrations.`,
    };
  }

  return {
    isInversion: false,
    severity: 'none',
    lapseRateC,
    rationale: `Normal adiabatic lapse rate with active air mixing (${windSpeedKmh} km/h winds). Favorable atmospheric dispersion conditions.`,
  };
}

const PLEDGE_IMPACT_WEIGHTS: Record<string, { co2Kg: number; pm25Grams: number }> = {
  carpool: { co2Kg: 4.8, pm25Grams: 22 },
  'clean-cooking': { co2Kg: 12.0, pm25Grams: 140 },
  'dust-control': { co2Kg: 1.5, pm25Grams: 85 },
  'waste-reduction': { co2Kg: 6.2, pm25Grams: 110 },
  'vulnerable-care': { co2Kg: 0.5, pm25Grams: 5 },
};

export function calculateCommunityOffset(pledgeCounts: Record<string, number>): {
  totalCo2Kg: number;
  totalPm25Grams: number;
} {
  let totalCo2Kg = 0;
  let totalPm25Grams = 0;

  for (const [key, count] of Object.entries(pledgeCounts)) {
    if (typeof count === 'number' && count > 0 && PLEDGE_IMPACT_WEIGHTS[key]) {
      totalCo2Kg += count * PLEDGE_IMPACT_WEIGHTS[key].co2Kg;
      totalPm25Grams += count * PLEDGE_IMPACT_WEIGHTS[key].pm25Grams;
    }
  }

  return {
    totalCo2Kg: Math.round(totalCo2Kg * 10) / 10,
    totalPm25Grams: Math.round(totalPm25Grams * 10) / 10,
  };
}
