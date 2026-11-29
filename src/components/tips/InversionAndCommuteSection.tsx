import React, { useState } from 'react';
import { Compass, Train, ShieldCheck } from 'lucide-react';
import {
  evaluateInversionRisk,
  calculateCommuteMetrics,
  dijkstraLowestExposure,
  type CommuteTransitMode,
} from '../../lib/compute/index.ts';

const SAMPLE_TRANSIT_GRAPH = {
  Home: [
    { to: 'Arterial Highway', distanceKm: 4, exposureRate: 3.2 },
    { to: 'Green Parkway Corridor', distanceKm: 5, exposureRate: 1.1 },
    { to: 'Underground Metro Link', distanceKm: 4.5, exposureRate: 0.9 },
  ],
  'Arterial Highway': [{ to: 'City Work Hub', distanceKm: 5, exposureRate: 3.5 }],
  'Green Parkway Corridor': [{ to: 'City Work Hub', distanceKm: 4, exposureRate: 1.3 }],
  'Underground Metro Link': [{ to: 'City Work Hub', distanceKm: 3.5, exposureRate: 0.8 }],
  'City Work Hub': [],
};

export const InversionAndCommuteSection: React.FC<{ aqi: number }> = ({ aqi }) => {
  const [distanceKm, setDistanceKm] = useState<number>(8);
  const [selectedMode, setSelectedMode] = useState<CommuteTransitMode>('metro');

  const inversion = evaluateInversionRisk(14, 18, 5);
  const currentMetrics = calculateCommuteMetrics(distanceKm, selectedMode, aqi);
  const dijkstraRoute = dijkstraLowestExposure(SAMPLE_TRANSIT_GRAPH, 'Home', 'City Work Hub');

  const modes: CommuteTransitMode[] = [
    'metro',
    'electric_bus',
    'bicycle',
    'walking',
    'ev',
    'gas_car',
  ];

  return (
    <section aria-label="Inversion Risk and Clean Transit Planner" className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Inversion Card */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#182228] border border-brand-border/80 dark:border-[#28353E] shadow-subtle">
          <div className="flex items-center gap-2 mb-2 text-amber-700 dark:text-amber-400">
            <Compass className="w-4.5 h-4.5" />
            <h3 className="font-heading font-bold text-[15px] text-brand-text dark:text-white">
              Atmospheric Inversion Modeling
            </h3>
          </div>
          <div className="flex items-center justify-between text-xs text-brand-text-secondary dark:text-slate-400 mb-2">
            <span>Thermal Cap Status</span>
            <span className="font-bold text-amber-600 dark:text-amber-400 uppercase">
              {inversion.severity} Inversion (+{inversion.lapseRateC}°C)
            </span>
          </div>
          <p className="text-[12px] text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
            {inversion.rationale}
          </p>
          <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-900/50 text-[11.5px] text-amber-900 dark:text-amber-200">
            <strong>Optimal Air Window:</strong> Postpone cardio until 1:00 PM – 4:00 PM when solar
            convection breaks the nocturnal smog inversion.
          </div>
        </div>

        {/* Clean Corridor Dijkstra Route */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#182228] border border-brand-border/80 dark:border-[#28353E] shadow-subtle">
          <div className="flex items-center gap-2 mb-2 text-teal-700 dark:text-teal-400">
            <Train className="w-4.5 h-4.5" />
            <h3 className="font-heading font-bold text-[15px] text-brand-text dark:text-white">
              Dijkstra Lowest-Exposure Routing
            </h3>
          </div>
          <p className="text-[12px] text-slate-600 dark:text-slate-300 leading-relaxed mb-2.5">
            Graph pathfinding algorithm selects corridors with minimal cumulative inhaled pollution:
          </p>
          {dijkstraRoute && (
            <div className="p-2.5 rounded-lg bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-900/50 text-[11.5px] text-teal-950 dark:text-teal-200 space-y-1">
              <div className="font-bold">
                Recommended Corridor: {dijkstraRoute.path.join(' → ')}
              </div>
              <div>
                Total Distance: {dijkstraRoute.totalDistanceKm} km | Exposure Score:{' '}
                {dijkstraRoute.totalExposureScore}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Multi-modal transit comparison */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#182228] border border-brand-border/80 dark:border-[#28353E] shadow-subtle overflow-x-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <h3 className="font-heading font-bold text-[15px] text-brand-text dark:text-white">
            Multi-Modal Inhaled Dose Comparison ({distanceKm} km Commute)
          </h3>
          <div className="flex items-center gap-2">
            <label
              htmlFor="commute-dist-input"
              className="text-xs text-brand-text-secondary dark:text-slate-400"
            >
              Distance:
            </label>
            <input
              id="commute-dist-input"
              type="number"
              min="1"
              max="50"
              value={distanceKm}
              onChange={(e) => setDistanceKm(Math.max(1, parseInt(e.target.value, 10) || 1))}
              className="w-16 px-2 py-1 text-xs rounded border border-brand-border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-brand-text dark:text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-center text-xs">
          {modes.map((m) => {
            const met = calculateCommuteMetrics(distanceKm, m, aqi);
            const isSelected = selectedMode === m;
            return (
              <button
                key={m}
                type="button"
                onClick={() => setSelectedMode(m)}
                className={`p-2.5 rounded-xl border transition-all text-left ${isSelected ? 'border-teal-500 bg-teal-50/70 dark:bg-teal-950/50' : 'border-brand-border/50 dark:border-slate-800'}`}
              >
                <div className="font-bold text-[11px] truncate text-brand-text dark:text-white">
                  {met.modeLabel}
                </div>
                <div className="text-teal-700 dark:text-teal-400 font-extrabold text-[13px]">
                  {met.pm25ExposureDoseUg} µg
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400">
                  {met.durationMinutes} min • {met.co2EmissionsKg} kg CO₂
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-3 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-brand-border/40 dark:border-slate-800 text-[12px] flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
          <span className="text-slate-700 dark:text-slate-300">
            <strong>{currentMetrics.modeLabel} Advisory: </strong>
            {currentMetrics.advisory}
          </span>
        </div>
      </div>
    </section>
  );
};
