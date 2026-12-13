import { decodeHtmlEntities } from '@/lib/utils';
import {
  CATEGORY_BENCHMARKS,
  END_OF_LIFE_FACTORS,
  GRID_CARBON_FACTORS,
  MANUFACTURING_PROCESS_FACTORS,
  MATERIAL_FACTORS,
  TRANSPORT_FACTORS,
  type ProductCategoryKey,
} from './factors';
import type { LcaInventory, SustainabilityAnalysisOutput } from './schema';

const roundTo = (value: number, decimals: number): number => {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
};

const clampScore = (value: number): number => Math.max(0, Math.min(100, Math.round(value)));

/**
 * Converte pegada de carbono (kg CO₂eq) e uso da terra (m²) para hectares globais (gha)
 * com base na taxa média de sequestro florestal da Global Footprint Network (~2,7 t CO₂/ha·ano,
 * fator de equivalência florestal ~1,26 => ~0,00037 gha/kg CO₂eq) e fator médio de uso do solo.
 */
const CARBON_TO_GHA = 0.00037;
const LAND_M2_TO_GHA = 0.00018;

function classifySustainability(totalScore: number): string {
  if (totalScore >= 70) return 'Sustentável';
  if (totalScore >= 40) return 'Regular';
  return 'Alto Impacto';
}

function calculateEnvironmentScore(params: {
  productCategory: ProductCategoryKey;
  carbonFootprint: number;
  waterFootprint: number;
  energeticFootprint: number;
  landUse: number;
  includesUseElectricity: boolean;
  endOfLife: LcaInventory['endOfLife'];
}): number {
  const {
    productCategory,
    carbonFootprint,
    waterFootprint,
    energeticFootprint,
    landUse,
    includesUseElectricity,
    endOfLife,
  } = params;

  const benchmark = CATEGORY_BENCHMARKS[productCategory] ?? CATEGORY_BENCHMARKS.general_manufactured;
  const carbonRef = benchmark.carbonRef + (includesUseElectricity ? benchmark.usePhaseCarbonRef : 0);
  const energyRef = benchmark.energyRef + (includesUseElectricity ? benchmark.usePhaseEnergyRef : 0);

  const normalizedImpact =
    0.4 * (carbonFootprint / carbonRef) +
    0.25 * (waterFootprint / benchmark.waterRef) +
    0.25 * (energeticFootprint / energyRef) +
    0.1 * (landUse / benchmark.landRef);

  // Curva suave centrada na referência da categoria (normalizedImpact = 1.0 => 50 pontos)
  const baseScore = 100 / (1 + normalizedImpact);

  let eolAdjustment = 0;
  if (endOfLife === 'recyclable_high') eolAdjustment = 5;
  else if (endOfLife === 'compostable' || endOfLife === 'consumed_food') eolAdjustment = 3;
  else if (endOfLife === 'ewaste_hazardous') eolAdjustment = -3;
  else if (endOfLife === 'landfill_mixed') eolAdjustment = -5;

  return clampScore(baseScore + eolAdjustment);
}

/**
 * Calcula de forma determinística todas as pegadas (carbono, hídrica, energética, ecológica e uso da terra)
 * e os escores finais a partir do Inventário de Ciclo de Vida (ICV).
 */
export function calculateLcaFromInventory(inventory: LcaInventory): SustainabilityAnalysisOutput {
  if (!inventory.isProduct) {
    return {
      isProduct: false,
      productName: inventory.productName || 'Não identificado',
      carbonFootprint: 0,
      waterFootprint: 0,
      energeticFootprint: 0,
      ecologicalFootprint: 0,
      landUse: 0,
      environmentalImpactDescription:
        inventory.qualitativeNotes || 'A entrada fornecida não representa um produto comercializável.',
      economyScore: 0,
      societyScore: 0,
      environmentScore: 0,
      totalScore: 0,
      sustainabilityCategory: 'Alto Impacto',
    };
  }

  const materials =
    inventory.materials.length > 0
      ? inventory.materials
      : [
          {
            materialKey: 'other_manufactured' as const,
            massKg: Math.max(0.05, inventory.totalMassKg || 0.25),
            componentName: inventory.productName,
          },
        ];

  let rawCarbon = 0;
  let rawWater = 0;
  let rawEnergy = 0;
  let rawLand = 0;
  let materialsMassKg = 0;

  const materialLines: string[] = [];

  for (const item of materials) {
    const mass = Math.max(0, item.massKg);
    if (mass === 0) continue;

    const factor = MATERIAL_FACTORS[item.materialKey] ?? MATERIAL_FACTORS.other_manufactured;
    const itemCarbon = mass * factor.carbonPerKg;
    const itemWater = mass * factor.waterPerKg;
    const itemEnergy = mass * factor.energyPerKg;
    const itemLand = mass * factor.landPerKg;

    rawCarbon += itemCarbon;
    rawWater += itemWater;
    rawEnergy += itemEnergy;
    rawLand += itemLand;
    materialsMassKg += mass;

    materialLines.push(
      `• ${item.componentName} (${roundTo(mass * 1000, 1)} g — ${factor.label}): ${roundTo(itemCarbon, 3)} kg CO₂eq | ${roundTo(itemWater, 1)} L | ${roundTo(itemEnergy, 2)} kWh`
    );
  }

  const effectiveMassKg = Math.max(materialsMassKg, inventory.totalMassKg || 0, 0.01);

  // Fase 2: Manufatura / Processamento
  const processFactor = MANUFACTURING_PROCESS_FACTORS[inventory.manufacturingProcess];
  const mfgGridFactor = GRID_CARBON_FACTORS[inventory.manufacturingRegion];
  const mfgEnergy = effectiveMassKg * processFactor.extraEnergyKwhPerKg;
  const mfgWater = effectiveMassKg * processFactor.extraWaterLitersPerKg;
  const mfgCarbon = mfgEnergy * mfgGridFactor;

  // Fase 3: Transporte
  let transportCarbon = 0;
  let transportEnergy = 0;
  for (const leg of inventory.transportLegs) {
    const dist = Math.max(0, leg.distanceKm);
    const modeFactor = TRANSPORT_FACTORS[leg.mode];
    transportCarbon += effectiveMassKg * dist * modeFactor.carbonPerKgKm;
    transportEnergy += effectiveMassKg * dist * modeFactor.energyKwhPerKgKm;
  }

  // Fase 4: Uso
  const useEnergy = Math.max(0, inventory.usePhase.electricityKwh);
  const useWater = Math.max(0, inventory.usePhase.waterLiters);
  const useCarbon = useEnergy * GRID_CARBON_FACTORS[inventory.usePhase.region];

  // Fase 5: Fim de vida
  const eolFactor = END_OF_LIFE_FACTORS[inventory.endOfLife];
  const eolCarbon = effectiveMassKg * eolFactor.carbonDeltaPerKg - rawCarbon * eolFactor.creditRatio;
  const eolEnergy = -(rawEnergy * eolFactor.creditRatio);

  const carbonFootprint = roundTo(
    Math.max(0.01, rawCarbon + mfgCarbon + transportCarbon + useCarbon + eolCarbon),
    2
  );
  const waterFootprint = roundTo(Math.max(0.1, rawWater + mfgWater + useWater), 1);
  const energeticFootprint = roundTo(
    Math.max(0.01, rawEnergy + mfgEnergy + transportEnergy + useEnergy + eolEnergy),
    2
  );
  const landUse = roundTo(Math.max(0, rawLand), 2);
  const ecologicalFootprint = roundTo(
    Math.max(0.0001, carbonFootprint * CARBON_TO_GHA + landUse * LAND_M2_TO_GHA),
    4
  );

  const economyScore = clampScore(inventory.economyScore);
  const societyScore = clampScore(inventory.societyScore);
  const includesUseElectricity = useEnergy > 0;
  const categoryBenchmark =
    CATEGORY_BENCHMARKS[inventory.productCategory] ?? CATEGORY_BENCHMARKS.general_manufactured;
  const environmentScore = calculateEnvironmentScore({
    productCategory: inventory.productCategory,
    carbonFootprint,
    waterFootprint,
    energeticFootprint,
    landUse,
    includesUseElectricity,
    endOfLife: inventory.endOfLife,
  });

  const totalScore = clampScore(environmentScore * 0.4 + societyScore * 0.3 + economyScore * 0.3);
  const sustainabilityCategory = classifySustainability(totalScore);
  const scopeLabel = includesUseElectricity ? 'Ciclo completo (com fase de uso)' : 'Produção + logística e descarte';
  const cleanProductName = decodeHtmlEntities(inventory.productName);
  const cleanNotes = decodeHtmlEntities(inventory.qualitativeNotes).trim();

  const descriptionParts = [
    cleanNotes,
    '',
    `Memória de cálculo ACV (categoria: ${categoryBenchmark.label} | escopo: ${scopeLabel} | massa: ${roundTo(effectiveMassKg, 3)} kg):`,
    ...materialLines.map(decodeHtmlEntities),
    `• Manufatura (${processFactor.label}): +${roundTo(mfgCarbon, 3)} kg CO₂eq | +${roundTo(mfgWater, 1)} L | +${roundTo(mfgEnergy, 2)} kWh`,
    `• Transporte: +${roundTo(transportCarbon, 3)} kg CO₂eq | +${roundTo(transportEnergy, 2)} kWh`,
    `• Fase de Uso: +${roundTo(useCarbon, 3)} kg CO₂eq | +${roundTo(useWater, 1)} L | +${roundTo(useEnergy, 2)} kWh`,
    `• Fim de Vida (${eolFactor.label}): ${eolCarbon >= 0 ? '+' : ''}${roundTo(eolCarbon, 3)} kg CO₂eq`,
    `• Composição da nota final: Ambiente ${environmentScore} (40%) + Sociedade ${societyScore} (30%) + Economia ${economyScore} (30%) = ${totalScore}/100 (${sustainabilityCategory})`,
  ];

  return {
    isProduct: true,
    productName: cleanProductName,
    carbonFootprint,
    waterFootprint,
    energeticFootprint,
    ecologicalFootprint,
    landUse,
    environmentalImpactDescription: descriptionParts.join('\n'),
    economyScore,
    societyScore,
    environmentScore,
    totalScore,
    sustainabilityCategory,
  };
}
