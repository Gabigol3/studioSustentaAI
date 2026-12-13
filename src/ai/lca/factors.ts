/**
 * Fatores científicos médios de Análise de Ciclo de Vida (ACV / LCA) por 1 kg de material/alimento.
 * Referências consolidadas:
 * - IPCC / Ecoinvent 3.x / DEFRA UK Conversion Factors (emissões de GEE em kg CO₂eq/kg)
 * - Water Footprint Network - Mekonnen & Hoekstra (pegada hídrica em litros/kg)
 * - Poore & Nemecek (2018, Science) para alimentos (CO₂eq e uso da terra em m²·ano/kg)
 * - EPE Brasil (Balanço Energético Nacional) vs média global da matriz elétrica
 */

export interface MaterialFactor {
  label: string;
  /** Emissões cradle-to-gate por kg (kg CO₂eq / kg) */
  carbonPerKg: number;
  /** Pegada hídrica por kg (litros / kg) */
  waterPerKg: number;
  /** Energia incorporada (CED) por kg (kWh / kg) */
  energyPerKg: number;
  /** Uso direto da terra por kg (m² / kg) */
  landPerKg: number;
}

export const MATERIAL_FACTORS = {
  // Metais
  aluminum_virgin: { label: 'Alumínio virgem', carbonPerKg: 16.5, waterPerKg: 1500, energyPerKg: 45.0, landPerKg: 0.5 },
  aluminum_recycled: { label: 'Alumínio reciclado', carbonPerKg: 1.2, waterPerKg: 120, energyPerKg: 3.5, landPerKg: 0.05 },
  steel_virgin: { label: 'Aço virgem', carbonPerKg: 2.3, waterPerKg: 50, energyPerKg: 6.5, landPerKg: 0.15 },
  steel_recycled: { label: 'Aço reciclado', carbonPerKg: 0.6, waterPerKg: 20, energyPerKg: 2.2, landPerKg: 0.03 },
  stainless_steel: { label: 'Aço inoxidável', carbonPerKg: 4.4, waterPerKg: 85, energyPerKg: 14.0, landPerKg: 0.2 },
  copper: { label: 'Cobre', carbonPerKg: 4.1, waterPerKg: 220, energyPerKg: 12.0, landPerKg: 0.3 },

  // Plásticos e borrachas
  plastic_pet: { label: 'Plástico PET virgem', carbonPerKg: 2.7, waterPerKg: 180, energyPerKg: 22.0, landPerKg: 0.05 },
  plastic_pet_recycled: { label: 'PET reciclado (rPET)', carbonPerKg: 1.1, waterPerKg: 45, energyPerKg: 8.0, landPerKg: 0.02 },
  plastic_hdpe_pp: { label: 'Polietileno / Polipropileno (PEAD/PP)', carbonPerKg: 2.1, waterPerKg: 95, energyPerKg: 20.0, landPerKg: 0.04 },
  plastic_abs_pc: { label: 'Plástico de engenharia (ABS/PC)', carbonPerKg: 4.2, waterPerKg: 160, energyPerKg: 26.0, landPerKg: 0.06 },
  rubber_synthetic: { label: 'Borracha sintética', carbonPerKg: 3.2, waterPerKg: 150, energyPerKg: 24.0, landPerKg: 0.1 },
  rubber_natural: { label: 'Borracha natural (látex)', carbonPerKg: 1.6, waterPerKg: 13000, energyPerKg: 4.5, landPerKg: 12.0 },

  // Têxteis e fibras
  cotton_conventional: { label: 'Algodão convencional', carbonPerKg: 6.8, waterPerKg: 10000, energyPerKg: 18.0, landPerKg: 14.0 },
  cotton_organic: { label: 'Algodão orgânico', carbonPerKg: 3.8, waterPerKg: 2500, energyPerKg: 12.0, landPerKg: 15.0 },
  polyester_virgin: { label: 'Poliéster virgem', carbonPerKg: 5.5, waterPerKg: 70, energyPerKg: 30.0, landPerKg: 0.1 },
  polyester_recycled: { label: 'Poliéster reciclado', carbonPerKg: 2.4, waterPerKg: 25, energyPerKg: 13.0, landPerKg: 0.03 },
  leather: { label: 'Couro bovino', carbonPerKg: 17.0, waterPerKg: 17000, energyPerKg: 22.0, landPerKg: 45.0 },
  wool: { label: 'Lã', carbonPerKg: 22.0, waterPerKg: 11000, energyPerKg: 16.0, landPerKg: 60.0 },

  // Papel, madeira, vidro e cerâmica
  paper_cardboard: { label: 'Papel / Papelão virgem', carbonPerKg: 1.1, waterPerKg: 250, energyPerKg: 7.0, landPerKg: 1.8 },
  paper_recycled: { label: 'Papel / Papelão reciclado', carbonPerKg: 0.65, waterPerKg: 110, energyPerKg: 4.0, landPerKg: 0.2 },
  wood_certified: { label: 'Madeira certificada', carbonPerKg: 0.45, waterPerKg: 200, energyPerKg: 2.5, landPerKg: 2.2 },
  bamboo: { label: 'Bambu', carbonPerKg: 0.55, waterPerKg: 350, energyPerKg: 2.8, landPerKg: 1.1 },
  glass_virgin: { label: 'Vidro virgem', carbonPerKg: 0.95, waterPerKg: 25, energyPerKg: 4.2, landPerKg: 0.03 },
  glass_recycled: { label: 'Vidro reciclado', carbonPerKg: 0.55, waterPerKg: 15, energyPerKg: 2.6, landPerKg: 0.01 },
  ceramic_porcelain: { label: 'Cerâmica / Porcelana', carbonPerKg: 1.3, waterPerKg: 35, energyPerKg: 5.5, landPerKg: 0.05 },

  // Eletrônicos
  electronics_pcb_ic: { label: 'Placas e semicondutores (PCB/IC)', carbonPerKg: 140.0, waterPerKg: 3200, energyPerKg: 420.0, landPerKg: 1.5 },
  lithium_battery: { label: 'Bateria de íon-lítio', carbonPerKg: 14.5, waterPerKg: 900, energyPerKg: 55.0, landPerKg: 0.4 },
  display_panel: { label: 'Painel de tela (LCD/OLED)', carbonPerKg: 38.0, waterPerKg: 1200, energyPerKg: 115.0, landPerKg: 0.6 },

  // Alimentos e bebidas
  beef: { label: 'Carne bovina', carbonPerKg: 60.0, waterPerKg: 15415, energyPerKg: 16.0, landPerKg: 164.0 },
  pork: { label: 'Carne suína', carbonPerKg: 7.6, waterPerKg: 5988, energyPerKg: 9.0, landPerKg: 17.0 },
  poultry: { label: 'Carne de aves', carbonPerKg: 6.1, waterPerKg: 4325, energyPerKg: 7.5, landPerKg: 12.0 },
  dairy_cheese: { label: 'Queijo / Laticínio concentrado', carbonPerKg: 21.2, waterPerKg: 5060, energyPerKg: 12.0, landPerKg: 88.0 },
  dairy_milk: { label: 'Leite fluido', carbonPerKg: 3.2, waterPerKg: 1020, energyPerKg: 2.2, landPerKg: 9.0 },
  eggs: { label: 'Ovos', carbonPerKg: 4.7, waterPerKg: 3265, energyPerKg: 5.5, landPerKg: 6.3 },
  rice: { label: 'Arroz', carbonPerKg: 4.0, waterPerKg: 2497, energyPerKg: 2.5, landPerKg: 2.8 },
  wheat_bread_pasta: { label: 'Trigo / Farinha / Massa / Pão', carbonPerKg: 1.4, waterPerKg: 1608, energyPerKg: 2.4, landPerKg: 3.8 },
  coffee_beans: { label: 'Café', carbonPerKg: 17.0, waterPerKg: 18900, energyPerKg: 11.0, landPerKg: 21.0 },
  chocolate_cocoa: { label: 'Cacau / Chocolate', carbonPerKg: 19.0, waterPerKg: 17196, energyPerKg: 10.0, landPerKg: 68.0 },
  fruits_vegetables: { label: 'Frutas, legumes e verduras', carbonPerKg: 0.55, waterPerKg: 420, energyPerKg: 0.9, landPerKg: 0.7 },
  legumes_soy_beans: { label: 'Grãos e leguminosas (feijão, soja, aveia)', carbonPerKg: 0.95, waterPerKg: 2145, energyPerKg: 1.4, landPerKg: 2.4 },
  sugar_oil_processed: { label: 'Açúcar / Óleo vegetal / Gorduras', carbonPerKg: 2.6, waterPerKg: 2100, energyPerKg: 3.8, landPerKg: 4.5 },
  water_beverage_base: { label: 'Água / Base líquida de bebida', carbonPerKg: 0.15, waterPerKg: 2.5, energyPerKg: 0.25, landPerKg: 0.02 },

  // Químicos e higiene
  chemical_surfactant_detergent: { label: 'Químicos / Tensoativos / Cosméticos', carbonPerKg: 2.8, waterPerKg: 180, energyPerKg: 11.0, landPerKg: 0.4 },

  // Genérico
  other_manufactured: { label: 'Outro material manufaturado', carbonPerKg: 3.0, waterPerKg: 120, energyPerKg: 10.0, landPerKg: 0.5 },
} as const satisfies Record<string, MaterialFactor>;

export type MaterialKey = keyof typeof MATERIAL_FACTORS;

/** Fatores de emissão elétrica da rede (kg CO₂eq / kWh) */
export const GRID_CARBON_FACTORS = {
  brazil: 0.09, // Matriz predominantemente renovável (EPE/MCTI)
  global: 0.475, // Média global (IEA)
} as const;

export type RegionKey = keyof typeof GRID_CARBON_FACTORS;

/** Consumo adicional na etapa de processamento/manufatura por kg de produto */
export const MANUFACTURING_PROCESS_FACTORS = {
  minimal_agricultural: { label: 'Colheita / Beneficiamento mínimo', extraEnergyKwhPerKg: 0.25, extraWaterLitersPerKg: 5 },
  food_cooking_baking: { label: 'Processamento / Cocção de alimentos', extraEnergyKwhPerKg: 1.8, extraWaterLitersPerKg: 15 },
  simple_molding_assembly: { label: 'Moldagem / Montagem simples', extraEnergyKwhPerKg: 2.5, extraWaterLitersPerKg: 12 },
  textile_dyeing_sewing: { label: 'Fiação / Tingimento / Costura têxtil', extraEnergyKwhPerKg: 8.5, extraWaterLitersPerKg: 120 },
  complex_electronics: { label: 'Manufatura eletrônica / Sala limpa', extraEnergyKwhPerKg: 35.0, extraWaterLitersPerKg: 250 },
} as const;

export type ManufacturingProcessKey = keyof typeof MANUFACTURING_PROCESS_FACTORS;

/** Fatores de transporte por tonelada-quilômetro convertidos para por kg·km */
export const TRANSPORT_FACTORS = {
  road_truck: { label: 'Rodoviário (caminhão)', carbonPerKgKm: 0.000105, energyKwhPerKgKm: 0.0004 },
  sea_ship: { label: 'Marítimo (navio cargueiro)', carbonPerKgKm: 0.000016, energyKwhPerKgKm: 0.00006 },
  rail: { label: 'Ferroviário', carbonPerKgKm: 0.000028, energyKwhPerKgKm: 0.0001 },
  air_freight: { label: 'Aéreo (carga)', carbonPerKgKm: 0.000602, energyKwhPerKgKm: 0.0023 },
} as const;

export type TransportModeKey = keyof typeof TRANSPORT_FACTORS;

/** Ajustes de fim de vida (reciclagem confere crédito parcial de carbono e energia) */
export const END_OF_LIFE_FACTORS = {
  consumed_food: { label: 'Consumido / Resíduo orgânico', carbonDeltaPerKg: 0.04, creditRatio: 0 },
  compostable: { label: 'Compostagem', carbonDeltaPerKg: 0.05, creditRatio: 0 },
  recyclable_high: { label: 'Alta taxa de reciclagem', carbonDeltaPerKg: 0, creditRatio: 0.15 },
  landfill_mixed: { label: 'Aterro sanitário / Descarte misto', carbonDeltaPerKg: 0.25, creditRatio: 0 },
  ewaste_hazardous: { label: 'Resíduo eletrônico (logística reversa / descarte)', carbonDeltaPerKg: 0.45, creditRatio: 0.08 },
} as const;

export type EndOfLifeKey = keyof typeof END_OF_LIFE_FACTORS;

export interface CategoryBenchmark {
  label: string;
  /** Referências típicas da categoria (ponto neutro ~50) */
  carbonRef: number;
  waterRef: number;
  energyRef: number;
  landRef: number;
  /** Acréscimo na referência quando o escopo inclui consumo elétrico relevante na fase de uso */
  usePhaseCarbonRef: number;
  usePhaseEnergyRef: number;
}

/**
 * Réguas de referência por categoria de produto para que a nota ambiental (0-100)
 * seja proporcional à categoria e ao escopo avaliado (apenas produção vs ciclo completo).
 */
export const CATEGORY_BENCHMARKS = {
  food_produce_grains: {
    label: 'Alimentos vegetais, frutas e grãos',
    carbonRef: 1.5,
    waterRef: 1000,
    energyRef: 2.0,
    landRef: 2.0,
    usePhaseCarbonRef: 0,
    usePhaseEnergyRef: 0,
  },
  food_animal_processed: {
    label: 'Carnes, laticínios e alimentos processados',
    carbonRef: 5.0,
    waterRef: 2500,
    energyRef: 5.0,
    landRef: 12.0,
    usePhaseCarbonRef: 0,
    usePhaseEnergyRef: 0,
  },
  beverage: {
    label: 'Bebidas',
    carbonRef: 0.5,
    waterRef: 150,
    energyRef: 1.5,
    landRef: 0.3,
    usePhaseCarbonRef: 0,
    usePhaseEnergyRef: 0,
  },
  apparel_textile: {
    label: 'Vestuário e têxteis',
    carbonRef: 6.0,
    waterRef: 2500,
    energyRef: 15.0,
    landRef: 5.0,
    usePhaseCarbonRef: 1.5,
    usePhaseEnergyRef: 3.0,
  },
  electronics_hardware: {
    label: 'Eletrônicos e hardware',
    carbonRef: 75.0,
    waterRef: 2000,
    energyRef: 350.0,
    landRef: 1.0,
    usePhaseCarbonRef: 60.0,
    usePhaseEnergyRef: 400.0,
  },
  reusable_durable_goods: {
    label: 'Bens duráveis e reutilizáveis',
    carbonRef: 3.5,
    waterRef: 400,
    energyRef: 10.0,
    landRef: 1.5,
    usePhaseCarbonRef: 0,
    usePhaseEnergyRef: 0,
  },
  packaging_disposable: {
    label: 'Embalagens e descartáveis',
    carbonRef: 0.4,
    waterRef: 50,
    energyRef: 1.5,
    landRef: 0.15,
    usePhaseCarbonRef: 0,
    usePhaseEnergyRef: 0,
  },
  home_cleaning_personal_care: {
    label: 'Higiene, limpeza e cosméticos',
    carbonRef: 1.8,
    waterRef: 180,
    energyRef: 6.0,
    landRef: 0.5,
    usePhaseCarbonRef: 0,
    usePhaseEnergyRef: 0,
  },
  general_manufactured: {
    label: 'Manufaturados em geral',
    carbonRef: 8.0,
    waterRef: 500,
    energyRef: 25.0,
    landRef: 2.0,
    usePhaseCarbonRef: 5.0,
    usePhaseEnergyRef: 30.0,
  },
} as const satisfies Record<string, CategoryBenchmark>;

export type ProductCategoryKey = keyof typeof CATEGORY_BENCHMARKS;
