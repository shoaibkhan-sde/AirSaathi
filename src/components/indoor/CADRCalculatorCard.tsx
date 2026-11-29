import React, { useState } from 'react';
import { Calculator, Wrench } from 'lucide-react';
import {
  calculateRoomVolume,
  calculateRequiredCADR,
  estimatePurificationTime,
  getCorsiRosenthalBoxBlueprint,
} from '../../lib/compute/cadrCalculations.ts';

export const CADRCalculatorCard: React.FC = () => {
  const [area, setArea] = useState<number>(18);
  const [height, setHeight] = useState<number>(2.8);
  const [ach, setAch] = useState<number>(4);

  const blueprint = getCorsiRosenthalBoxBlueprint();

  const volume = calculateRoomVolume(Math.max(1, area), Math.max(1, height));
  const requiredCADR = calculateRequiredCADR(volume, ach);
  const estMinutes = estimatePurificationTime(volume, blueprint.estimatedCadrM3H, 0.8);

  return (
    <section
      aria-label="Room CADR & DIY Air Purifier Calculator"
      className="rounded-2xl bg-white dark:bg-[#182228] border border-brand-border/80 dark:border-[#28353E] p-4 sm:p-6 shadow-subtle"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-4 border-b border-brand-border/50 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-teal-50 dark:bg-teal-950/80 border border-teal-200/80 dark:border-teal-800/60 flex items-center justify-center text-teal-700 dark:text-teal-400">
            <Calculator className="w-4.5 h-4.5" />
          </div>
          <div>
            <h2 className="font-heading font-bold text-[16px] sm:text-[18px] text-brand-text dark:text-white leading-tight">
              Room CADR & DIY Purifier Sizing
            </h2>
            <p className="text-[12px] text-brand-text-secondary dark:text-slate-400">
              Clean Air Delivery Rate based on ASHRAE 4–5 ACH smog mitigation standard
            </p>
          </div>
        </div>
        <span className="text-[11.5px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 self-start sm:self-auto">
          Scientific Kinetic Model
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <div>
          <label
            htmlFor="room-area-input"
            className="block text-[12px] font-semibold text-brand-text dark:text-slate-300 mb-1"
          >
            Room Area (m²)
          </label>
          <input
            id="room-area-input"
            type="number"
            min="5"
            max="120"
            value={area}
            onChange={(e) => setArea(parseFloat(e.target.value) || 1)}
            className="w-full px-3 py-1.5 text-[13px] rounded-lg border border-brand-border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-brand-text dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>
        <div>
          <label
            htmlFor="room-height-input"
            className="block text-[12px] font-semibold text-brand-text dark:text-slate-300 mb-1"
          >
            Ceiling Height (m)
          </label>
          <input
            id="room-height-input"
            type="number"
            step="0.1"
            min="2.0"
            max="5.0"
            value={height}
            onChange={(e) => setHeight(parseFloat(e.target.value) || 1)}
            className="w-full px-3 py-1.5 text-[13px] rounded-lg border border-brand-border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-brand-text dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>
        <div>
          <label
            htmlFor="room-ach-input"
            className="block text-[12px] font-semibold text-brand-text dark:text-slate-300 mb-1"
          >
            Target Air Changes/Hour (ACH)
          </label>
          <select
            id="room-ach-input"
            value={ach}
            onChange={(e) => setAch(parseInt(e.target.value, 10))}
            className="w-full px-3 py-1.5 text-[13px] rounded-lg border border-brand-border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-brand-text dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value={3}>3 ACH (Moderate Baseline)</option>
            <option value={4}>4 ACH (ASHRAE Recommended)</option>
            <option value={5}>5 ACH (Severe Smog / Asthmatic)</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-brand-border/40 dark:border-slate-800 text-center">
        <div>
          <span className="text-[11px] text-brand-text-secondary dark:text-slate-400">
            Total Volume
          </span>
          <p className="text-[17px] font-bold text-brand-text dark:text-white">{volume} m³</p>
        </div>
        <div>
          <span className="text-[11px] text-brand-text-secondary dark:text-slate-400">
            Required CADR
          </span>
          <p className="text-[17px] font-bold text-teal-700 dark:text-teal-400">
            {requiredCADR} m³/h
          </p>
        </div>
        <div>
          <span className="text-[11px] text-brand-text-secondary dark:text-slate-400">
            80% Cleanse Time
          </span>
          <p className="text-[17px] font-bold text-emerald-700 dark:text-emerald-400">
            ~{estMinutes} min
          </p>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-brand-border/40 dark:border-slate-800 flex items-start gap-3">
        <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-900/50 text-amber-700 dark:text-amber-400 shrink-0">
          <Wrench className="w-4 h-4" />
        </div>
        <div className="text-[12px] leading-relaxed text-slate-700 dark:text-slate-300">
          <span className="font-bold text-brand-text dark:text-white">{blueprint.name}: </span>
          Delivers ~{blueprint.estimatedCadrM3H} m³/h CADR using {blueprint.filterCount}×{' '}
          {blueprint.filterType} filters + {blueprint.fanSizeInches}" box fan for under $
          {blueprint.estimatedCostUsd} (48 dB). Matches commercial $400 HEPA purifiers.
        </div>
      </div>
    </section>
  );
};
