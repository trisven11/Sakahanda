/**
 * FAO-56 Water Balance and Agronomic Engine for SakaHanda
 * Morong, Rizal Palay (Rice) Pilot
 */

export interface WaterBalanceConfig {
  thetaFC: number; // Field capacity (volumetric moisture, e.g. 0.38 for clay loam / silty clay)
  thetaWP: number; // Permanent wilting point (e.g. 0.20)
  rootDepthM: number; // Root depth Zr (0.6m for mid-season palay)
  depletionP: number; // Readily available water fraction p (0.40 for rice)
  kc: number; // Crop coefficient Kc (1.20 for mid-season rice)
  runoffFraction: number; // Runoff fraction (0.20 flat assumption)
}

export const DEFAULT_PALAY_CONFIG: WaterBalanceConfig = {
  thetaFC: 0.38,
  thetaWP: 0.20,
  rootDepthM: 0.60,
  depletionP: 0.40,
  kc: 1.20,
  runoffFraction: 0.20,
};

export interface ForecastItem {
  date: string;
  dayName: string;
  rainMm: number;
  et0Mm: number;
  rainProb?: number;
}

export interface WaterBalanceResult {
  tawMm: number; // Total Available Water
  rawMm: number; // Readily Available Water (stress threshold)
  initialDepletionMm: number; // Dr,0
  daysUntilStress: number; // 0 to 16
  depletionTrajectory: number[]; // Depletion per day
  stressReached: boolean;
}

/**
 * Calculates TAW (Total Available Water)
 * TAW = 1000 * (thetaFC - thetaWP) * Zr (mm)
 */
export function calculateTAW(config: WaterBalanceConfig = DEFAULT_PALAY_CONFIG): number {
  return 1000 * (config.thetaFC - config.thetaWP) * config.rootDepthM;
}

/**
 * Calculates RAW (Readily Available Water before water stress)
 * RAW = p * TAW (mm)
 */
export function calculateRAW(config: WaterBalanceConfig = DEFAULT_PALAY_CONFIG): number {
  return config.depletionP * calculateTAW(config);
}

/**
 * Calculates starting depletion Dr,0 from soil moisture reading (percentage 0-100)
 * Note: If soil moisture is >= field capacity (e.g. wet cup 70% saturated),
 * the depletion is 0 mm.
 */
export function calculateInitialDepletion(
  moisturePct: number,
  config: WaterBalanceConfig = DEFAULT_PALAY_CONFIG
): number {
  const thetaMeasured = moisturePct / 100;
  if (thetaMeasured >= config.thetaFC) {
    return 0;
  }
  // When moisture drops below FC, depletion accumulates
  const depletion = 1000 * (config.thetaFC - thetaMeasured) * config.rootDepthM;
  return Math.max(0, Math.round(depletion * 10) / 10);
}

/**
 * Runs FAO-56 daily water balance simulation forward without irrigation:
 * Dr,i = Dr,i-1 - (P_i - RO_i) + Kc * ET0,i
 */
export function simulateWaterBalance(
  moisturePct: number,
  forecast: ForecastItem[],
  config: WaterBalanceConfig = DEFAULT_PALAY_CONFIG
): WaterBalanceResult {
  const taw = Math.round(calculateTAW(config));
  const raw = Math.round(calculateRAW(config));
  let currentDr = calculateInitialDepletion(moisturePct, config);
  const initialDepletion = currentDr;

  const trajectory: number[] = [currentDr];
  let daysUntilStress = -1;

  // If already at or past RAW from current sensor reading:
  if (currentDr >= raw) {
    return {
      tawMm: taw,
      rawMm: raw,
      initialDepletionMm: initialDepletion,
      daysUntilStress: 0,
      depletionTrajectory: trajectory,
      stressReached: true,
    };
  }

  for (let i = 0; i < forecast.length; i++) {
    const day = forecast[i];
    const effectiveRain = day.rainMm * (1 - config.runoffFraction);
    const cropEt = config.kc * day.et0Mm;

    // Dr,i = Dr,i-1 - (P_eff) + ETc
    currentDr = currentDr - effectiveRain + cropEt;
    if (currentDr < 0) currentDr = 0;
    if (currentDr > taw) currentDr = taw;

    trajectory.push(Math.round(currentDr * 10) / 10);

    if (currentDr >= raw && daysUntilStress === -1) {
      daysUntilStress = i + 1;
    }
  }

  if (daysUntilStress === -1) {
    // Stress not reached in forecast horizon
    daysUntilStress = Math.min(14, forecast.length + 4);
  }

  return {
    tawMm: taw,
    rawMm: raw,
    initialDepletionMm: initialDepletion,
    daysUntilStress,
    depletionTrajectory: trajectory,
    stressReached: daysUntilStress <= forecast.length,
  };
}

export type RiskLevel = 'LIGTAS' | 'BANTAYAN' | 'KRITIKAL';

export interface StateMachineState {
  currentLevel: RiskLevel;
  pendingLevel?: RiskLevel;
  consecutiveStepsAtPending: number;
}

/**
 * Alert state machine with hysteresis:
 * Escalation is immediate:
 * - days <= 2 => KRITIKAL immediately
 * - days <= 5 => BANTAYAN immediately (unless already KRITIKAL)
 * De-escalation requires clearing the threshold by 1 day on 2 consecutive runs:
 * - KRITIKAL -> BANTAYAN requires days >= 3 for 2 consecutive runs
 * - BANTAYAN -> LIGTAS requires days >= 6 for 2 consecutive runs
 */
export function evaluateAlertLevel(
  daysUntilStress: number,
  previousState: StateMachineState
): { nextLevel: RiskLevel; nextState: StateMachineState; changed: boolean } {
  let targetLevel: RiskLevel = 'LIGTAS';
  if (daysUntilStress <= 2) {
    targetLevel = 'KRITIKAL';
  } else if (daysUntilStress <= 5) {
    targetLevel = 'BANTAYAN';
  } else {
    targetLevel = 'LIGTAS';
  }

  const prev = previousState.currentLevel;

  // Immediate escalation
  if (targetLevel === 'KRITIKAL' && prev !== 'KRITIKAL') {
    return {
      nextLevel: 'KRITIKAL',
      nextState: { currentLevel: 'KRITIKAL', consecutiveStepsAtPending: 0 },
      changed: true,
    };
  }

  if (targetLevel === 'BANTAYAN' && prev === 'LIGTAS') {
    return {
      nextLevel: 'BANTAYAN',
      nextState: { currentLevel: 'BANTAYAN', consecutiveStepsAtPending: 0 },
      changed: true,
    };
  }

  // De-escalation check with hysteresis
  if (prev === 'KRITIKAL' && daysUntilStress >= 3) {
    const candidateLevel: RiskLevel = daysUntilStress >= 6 ? 'LIGTAS' : 'BANTAYAN';
    if (previousState.pendingLevel === candidateLevel) {
      const steps = previousState.consecutiveStepsAtPending + 1;
      if (steps >= 2) {
        return {
          nextLevel: candidateLevel,
          nextState: { currentLevel: candidateLevel, consecutiveStepsAtPending: 0 },
          changed: true,
        };
      }
      return {
        nextLevel: prev,
        nextState: { currentLevel: prev, pendingLevel: candidateLevel, consecutiveStepsAtPending: steps },
        changed: false,
      };
    } else {
      return {
        nextLevel: prev,
        nextState: { currentLevel: prev, pendingLevel: candidateLevel, consecutiveStepsAtPending: 1 },
        changed: false,
      };
    }
  }

  if (prev === 'BANTAYAN' && daysUntilStress >= 6) {
    if (previousState.pendingLevel === 'LIGTAS') {
      const steps = previousState.consecutiveStepsAtPending + 1;
      if (steps >= 2) {
        return {
          nextLevel: 'LIGTAS',
          nextState: { currentLevel: 'LIGTAS', consecutiveStepsAtPending: 0 },
          changed: true,
        };
      }
      return {
        nextLevel: prev,
        nextState: { currentLevel: prev, pendingLevel: 'LIGTAS', consecutiveStepsAtPending: steps },
        changed: false,
      };
    } else {
      return {
        nextLevel: prev,
        nextState: { currentLevel: prev, pendingLevel: 'LIGTAS', consecutiveStepsAtPending: 1 },
        changed: false,
      };
    }
  }

  // Same level or still in hysteresis band
  return {
    nextLevel: prev,
    nextState: { currentLevel: prev, consecutiveStepsAtPending: 0 },
    changed: false,
  };
}

/**
 * Formats SMS messages strictly compliant with GSM-7 (max 160 characters)
 */
export function generateSMSAdvisory(
  level: RiskLevel,
  barangayName: string,
  daysUntilStress: number,
  endDateStr: string = 'Okt 14'
): { filipino: string; english: string; ilocano: string } {
  if (level === 'KRITIKAL') {
    if (daysUntilStress <= 0) {
      return {
        filipino: `SakaHanda Brgy ${barangayName}: Kulang na sa tubig ngayon ang palay mo. Halos walang ulan hanggang ${endDateStr}. Kung may bomba, magpatubig na agad.`,
        english: `SakaHanda Brgy ${barangayName}: Your rice crop is short of water today. Almost no rain until ${endDateStr}. If you have a pump, irrigate now.`,
        ilocano: `SakaHanda Brgy ${barangayName}: Kurang ti danum ti pagay mo ita. Awan ti tudo agingga ${endDateStr}. Nu adda bomba, agpadanum kayon.`,
      };
    }
    return {
      filipino: `SakaHanda Brgy ${barangayName}: Mga ${daysUntilStress} araw na lang bago kulangin sa tubig ang palay mo. Halos walang ulan hanggang ${endDateStr}. Kung may bomba, magpatubig na.`,
      english: `SakaHanda Brgy ${barangayName}: About ${daysUntilStress} days left before water stress on your rice. Almost no rain until ${endDateStr}. If you have a pump, irrigate now.`,
      ilocano: `SakaHanda Brgy ${barangayName}: Addan ${daysUntilStress} nga aldaw sakbay nga agkurang ti danum. Bassit ti tudo inggana ${endDateStr}. Nu adda bomba, agpadanum kayon.`,
    };
  }

  if (level === 'BANTAYAN') {
    return {
      filipino: `SakaHanda Brgy ${barangayName}: Natutuyo na ang lupa. Mga ${daysUntilStress} araw bago kulangin sa tubig ang palay mo. Huwag munang magbomba. Bantayan ang tubo ng AWD.`,
      english: `SakaHanda Brgy ${barangayName}: Soil is drying. About ${daysUntilStress} days before water stress. Do not pump yet. Monitor the AWD field water tube.`,
      ilocano: `SakaHanda Brgy ${barangayName}: Agmamaga ti daga. Adda ${daysUntilStress} nga aldaw sakbay nga agkurang ti danum. Dika pay agbomba. Bantayan ti tubo nga AWD.`,
    };
  }

  // Back to LIGTAS
  return {
    filipino: `SakaHanda Brgy ${barangayName}: Sapat na ulit ang tubig sa lupa ng palay mo dahil sa ulan. Wala munang kailangang gawin.`,
    english: `SakaHanda Brgy ${barangayName}: Soil moisture is sufficient again thanks to rain. No action needed for now.`,
    ilocano: `SakaHanda Brgy ${barangayName}: Umdas manen ti danum ti pagay gapu iti tudo. Awan ti masapul nga aramiden pay.`,
  };
}
