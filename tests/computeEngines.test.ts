import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateRoomVolume,
  calculateRequiredCADR,
  estimatePurificationTime,
  getCorsiRosenthalBoxBlueprint,
  calculateExposureDose,
  calculateCommuteMetrics,
  dijkstraLowestExposure,
  evaluateInversionRisk,
  calculateCommunityOffset,
} from '../src/lib/compute/index.ts';

test('Compute: calculateRoomVolume computes valid volume and rejects invalid values', () => {
  assert.equal(calculateRoomVolume(20, 2.8), 56);
  assert.throws(() => calculateRoomVolume(-10, 2.5), RangeError);
  assert.throws(() => calculateRoomVolume(20, 0), RangeError);
});

test('Compute: calculateRequiredCADR targets 4-5 ACH standard for smog protection', () => {
  const vol = calculateRoomVolume(25, 2.5); // 62.5 m3
  assert.equal(calculateRequiredCADR(vol, 4), 250);
  assert.equal(calculateRequiredCADR(vol, 5), 313);
  assert.throws(() => calculateRequiredCADR(vol, -1), RangeError);
});

test('Compute: estimatePurificationTime models single-compartment first-order decay', () => {
  const vol = 50; // 50 m3
  const cadr = 250; // 250 m3/h
  const time80 = estimatePurificationTime(vol, cadr, 0.8);
  assert.ok(time80 > 15 && time80 < 25, `Expected time ~19 min, got ${time80}`);
  assert.throws(() => estimatePurificationTime(vol, cadr, 1.2), RangeError);
});

test('Compute: getCorsiRosenthalBoxBlueprint returns open-source DIY specifications', () => {
  const bp = getCorsiRosenthalBoxBlueprint();
  assert.equal(bp.estimatedCadrM3H, 350);
  assert.equal(bp.filterCount, 4);
  assert.equal(bp.estimatedCostUsd, 40);
});

test('Compute: calculateExposureDose computes inhaled PM2.5 dose accurately', () => {
  // 150 ug/m3 * 0.5 hours * 0.6 m3/h * (1 - 0.75 protection)
  const dose = calculateExposureDose(150, 0.5, 0.6, 0.75);
  assert.equal(dose, 11.3);
  assert.throws(() => calculateExposureDose(-50, 1, 0.5), RangeError);
});

test('Compute: calculateCommuteMetrics recommends underground rail during high smog', () => {
  const metrics = calculateCommuteMetrics(10, 'metro', 250);
  assert.equal(metrics.mode, 'metro');
  assert.equal(metrics.isRecommended, true);
  assert.ok(metrics.durationMinutes > 0);
  assert.ok(metrics.co2EmissionsKg > 0);

  const cyclingSmog = calculateCommuteMetrics(5, 'bicycle', 250);
  assert.equal(cyclingSmog.isRecommended, false);
  assert.ok(cyclingSmog.advisory.includes('HAZARD'));
});

test('Compute: dijkstraLowestExposure finds clean corridor bypassing smog hotspots', () => {
  const graph = {
    A: [
      { to: 'B', distanceKm: 5, exposureRate: 3.5 }, // Highway: congested
      { to: 'C', distanceKm: 6, exposureRate: 1.0 }, // Parkway: clean corridor
    ],
    B: [{ to: 'D', distanceKm: 4, exposureRate: 3.0 }],
    C: [{ to: 'D', distanceKm: 3, exposureRate: 1.2 }],
    D: [],
  };

  const result = dijkstraLowestExposure(graph, 'A', 'D');
  assert.ok(result !== null);
  assert.deepEqual(result.path, ['A', 'C', 'D']);
  assert.equal(result.totalDistanceKm, 9);
  assert.equal(result.totalExposureScore, 9.6);
});

test('Compute: evaluateInversionRisk detects thermal boundary caps', () => {
  // Inversion: ground colder than aloft with calm wind
  const severe = evaluateInversionRisk(12, 16, 4);
  assert.equal(severe.isInversion, true);
  assert.equal(severe.severity, 'severe');
  assert.ok(severe.rationale.includes('Strong thermal cap'));

  // Normal adiabatic dispersion
  const normal = evaluateInversionRisk(22, 17, 15);
  assert.equal(normal.isInversion, false);
  assert.equal(normal.severity, 'none');
});

test('Compute: calculateCommunityOffset tallies collective emission abated', () => {
  const offsets = calculateCommunityOffset({
    carpool: 10,
    'clean-cooking': 5,
    'dust-control': 8,
  });
  assert.equal(offsets.totalCo2Kg, 120);
  assert.equal(offsets.totalPm25Grams, 1600);
});
