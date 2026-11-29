export interface CorsiRosenthalSpecs {
  name: string;
  estimatedCadrM3H: number;
  filterType: string;
  filterCount: number;
  fanSizeInches: number;
  estimatedCostUsd: number;
  noiseLevelDb: number;
  maintenanceMonths: number;
}

export function calculateRoomVolume(areaSqM: number, heightM: number): number {
  if (!Number.isFinite(areaSqM) || areaSqM <= 0) {
    throw new RangeError(`Room area must be strictly positive. Received: ${areaSqM}`);
  }
  if (!Number.isFinite(heightM) || heightM <= 0) {
    throw new RangeError(`Room height must be strictly positive. Received: ${heightM}`);
  }
  return Math.round(areaSqM * heightM * 100) / 100;
}

export function calculateRequiredCADR(volumeM3: number, desiredACH = 4): number {
  if (!Number.isFinite(volumeM3) || volumeM3 <= 0) {
    throw new RangeError(`Room volume must be strictly positive. Received: ${volumeM3}`);
  }
  if (!Number.isFinite(desiredACH) || desiredACH <= 0) {
    throw new RangeError(`Desired ACH must be strictly positive. Received: ${desiredACH}`);
  }
  return Math.round(volumeM3 * desiredACH);
}

export function estimatePurificationTime(
  volumeM3: number,
  cadrM3H: number,
  targetEfficiency = 0.8
): number {
  if (!Number.isFinite(volumeM3) || volumeM3 <= 0) {
    throw new RangeError(`Volume must be > 0. Received: ${volumeM3}`);
  }
  if (!Number.isFinite(cadrM3H) || cadrM3H <= 0) {
    throw new RangeError(`CADR must be > 0. Received: ${cadrM3H}`);
  }
  if (!Number.isFinite(targetEfficiency) || targetEfficiency <= 0 || targetEfficiency >= 1) {
    throw new RangeError(
      `Target efficiency must be between 0 and 1. Received: ${targetEfficiency}`
    );
  }
  const hours = (-Math.log(1 - targetEfficiency) * volumeM3) / cadrM3H;
  return Math.max(1, Math.round(hours * 60));
}

export function getCorsiRosenthalBoxBlueprint(): CorsiRosenthalSpecs {
  return {
    name: 'DIY Corsi-Rosenthal Box Air Purifier',
    estimatedCadrM3H: 350,
    filterType: 'MERV-13 (20x20x2 in)',
    filterCount: 4,
    fanSizeInches: 20,
    estimatedCostUsd: 40,
    noiseLevelDb: 48,
    maintenanceMonths: 6,
  };
}
