import type { UserProfile, CityLocation, RecommendationItem } from '../../types';

const HIGH_AQI_THRESHOLD = 150;
const SEVERE_AQI_THRESHOLD = 250;
const MAX_RECOMMENDATIONS = 3;

function buildRec(
  id: string,
  title: string,
  desc: string,
  cat: RecommendationItem['category'],
  icon: RecommendationItem['iconType'],
  why: string,
  effort: RecommendationItem['effort'],
  exposure: string,
  extra: Partial<RecommendationItem> = {}
): RecommendationItem {
  return {
    id,
    title,
    description: desc,
    category: cat,
    iconType: icon,
    whyItMatters: why,
    effort,
    exposureReduction: exposure,
    saved: false,
    completed: false,
    ...extra,
  };
}

function getActiveCommuteRec(isHighAQI: boolean): RecommendationItem {
  return buildRec(
    isHighAQI ? 'rec-travel-active-high' : 'rec-travel-active-mod',
    isHighAQI ? 'Calibrate active commute route' : 'Enjoy active commute with low-traffic routing',
    isHighAQI
      ? 'Shift morning travel by 35 minutes to bypass inversion, and choose tree-lined secondary streets.'
      : 'Conditions are acceptable for walking and cycling. Opt for park corridors rather than highway lanes.',
    'travel',
    'bike',
    isHighAQI
      ? 'Deep breathing during morning exercise doubles particulate lung deposition.'
      : 'Buffer vegetation naturally filters coarse road dust and vehicular plumes.',
    isHighAQI ? 'Medium' : 'Low',
    isHighAQI
      ? 'Avoids peak morning vehicle emission plumes'
      : 'Reduces direct roadside exhaust exposure',
    {
      alternative: isHighAQI
        ? 'Take rapid metro/bus on high smog mornings or wear an N95 respirator.'
        : undefined,
    }
  );
}

function getVehicleCommuteRec(): RecommendationItem {
  return buildRec(
    'rec-travel-car',
    'Run cabin air recirculation in heavy traffic',
    'Activate internal recirculation mode when commuting on congested avenues.',
    'travel',
    'mask',
    'Direct vehicle exhaust entering cabin air increases nitrogen dioxide and particulate load.',
    'Low',
    'Cuts in-cabin particulate infiltration by up to 70%'
  );
}

function getTransitCommuteRec(): RecommendationItem {
  return buildRec(
    'rec-travel-transit',
    'Keep N95 respirator ready for transit stops',
    'Roadside bus shelters and open platforms experience high localized diesel exhaust.',
    'travel',
    'mask',
    'Short stops near idling diesel transit deliver disproportionately high fine soot.',
    'Low',
    'Shields against direct tailpipe exhaust bursts'
  );
}

function getCommuteRec(commuteMode: string, isHighAQI: boolean): RecommendationItem {
  if (commuteMode === 'Bicycle' || commuteMode === 'Walking') {
    return getActiveCommuteRec(isHighAQI);
  }
  return commuteMode === 'Car' ? getVehicleCommuteRec() : getTransitCommuteRec();
}

function getBiomassIndoorRec(): RecommendationItem {
  return buildRec(
    'rec-cooking-biomass',
    'Ensure dedicated kitchen draft during cooking',
    'Keep kitchen exhaust or high windows active during solid-fuel cooking.',
    'indoor',
    'stove',
    'Unvented biomass smoke contains intense concentrations of fine soot and carbon monoxide.',
    'Medium',
    'Diverts primary combustion products outdoors'
  );
}

function getPurifierIndoorRec(): RecommendationItem {
  return buildRec(
    'rec-indoor-purifier',
    'Run HEPA purifier in active living spaces',
    'Operate your purifier continuously on medium mode in occupied family areas.',
    'indoor',
    'purifier',
    'Mechanical filtration continuously captures microscopic particles that settle on furniture.',
    'Low',
    'Clears up to 90% of recirculating indoor particulates',
    { saved: true }
  );
}

function getVentilationIndoorRec(city: string): RecommendationItem {
  return buildRec(
    'rec-indoor-vent',
    'Time natural ventilation with afternoon sun',
    `Current AQI in ${city} peaks in morning. Open windows briefly in mid-afternoon.`,
    'indoor',
    'window',
    'Midday solar warming disperses ground-level inversion smog naturally.',
    'Low',
    'Avoids morning particulate ingress by up to 60%'
  );
}

function getIndoorRec(profile: UserProfile, _aqi: number): RecommendationItem {
  if (profile.cookingFuel === 'Biomass / wood') return getBiomassIndoorRec();
  if (profile.hasAirPurifier) return getPurifierIndoorRec();
  return getVentilationIndoorRec(profile.city);
}

function getChildrenHouseholdRec(cityName: string): RecommendationItem {
  return buildRec(
    'rec-household-children',
    'Prioritize indoor playtime during morning inversion',
    `Calibrated for children in ${cityName}: Move heavy cardio and playground activities indoors.`,
    'routine',
    'workout',
    'Children breathe more air per kilogram of body weight, increasing particulate vulnerability.',
    'Low',
    'Shields growing lungs from peak pollution'
  );
}

function getSeniorsHouseholdRec(cityName: string): RecommendationItem {
  return buildRec(
    'rec-household-seniors',
    'Schedule gentle walking after morning smog clears',
    `Tailored for seniors in ${cityName}: Shift outdoor exercise to late afternoon (04:30 PM).`,
    'routine',
    'workout',
    'Cold morning air inversion fine particulates constrict coronary and bronchial vessels.',
    'Low',
    'Minimizes cardiovascular exposure during morning spikes'
  );
}

function getAdultsHouseholdRec(isSevere: boolean): RecommendationItem {
  return buildRec(
    'rec-routine-adults-workout',
    isSevere ? 'Choose indoor workout facility today' : 'Optimize workout window for cleaner air',
    isSevere
      ? 'High ambient AQI traps particulates near ground level. Opt for a ventilated indoor gym.'
      : 'Solar radiation disperses ground particulates. Best outdoor exercise window is 03:00–05:00 PM.',
    'routine',
    'workout',
    'Strenuous cardio bypasses nasal filtration, pulling soot into deep airway branches.',
    'Low',
    'Protects deep lung tissues during high pollution'
  );
}

function getHouseholdRec(profile: UserProfile, city: CityLocation): RecommendationItem {
  const isHigh = city.aqi > HIGH_AQI_THRESHOLD;
  const isSevere = city.aqi > SEVERE_AQI_THRESHOLD;
  if (profile.householdMembers.includes('children') && isHigh) {
    return getChildrenHouseholdRec(city.name);
  }
  if (profile.householdMembers.includes('seniors')) {
    return getSeniorsHouseholdRec(city.name);
  }
  return getAdultsHouseholdRec(isSevere);
}

export function generatePersonalizedRecommendations(
  profile: UserProfile,
  city: CityLocation
): RecommendationItem[] {
  const isHighAQI = city.aqi > HIGH_AQI_THRESHOLD;
  return [
    getCommuteRec(profile.commuteMode, isHighAQI),
    getIndoorRec(profile, city.aqi),
    getHouseholdRec(profile, city),
  ].slice(0, MAX_RECOMMENDATIONS);
}
