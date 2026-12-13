import { z } from 'genkit';
import {
  CATEGORY_BENCHMARKS,
  END_OF_LIFE_FACTORS,
  GRID_CARBON_FACTORS,
  MANUFACTURING_PROCESS_FACTORS,
  MATERIAL_FACTORS,
  TRANSPORT_FACTORS,
  type EndOfLifeKey,
  type ManufacturingProcessKey,
  type MaterialKey,
  type ProductCategoryKey,
  type RegionKey,
  type TransportModeKey,
} from './factors';

const categoryKeys = Object.keys(CATEGORY_BENCHMARKS) as [ProductCategoryKey, ...ProductCategoryKey[]];
const materialKeys = Object.keys(MATERIAL_FACTORS) as [MaterialKey, ...MaterialKey[]];
const processKeys = Object.keys(MANUFACTURING_PROCESS_FACTORS) as [
  ManufacturingProcessKey,
  ...ManufacturingProcessKey[],
];
const regionKeys = Object.keys(GRID_CARBON_FACTORS) as [RegionKey, ...RegionKey[]];
const transportKeys = Object.keys(TRANSPORT_FACTORS) as [TransportModeKey, ...TransportModeKey[]];
const endOfLifeKeys = Object.keys(END_OF_LIFE_FACTORS) as [EndOfLifeKey, ...EndOfLifeKey[]];

/**
 * Inventário de Ciclo de Vida (ICV) extraído pelo modelo de IA para alimentar a calculadora determinística.
 */
export const LcaInventorySchema = z.object({
  isProduct: z
    .boolean()
    .describe(
      'Indica se a entrada descreve ou mostra um produto comercializável (incluindo alimentos e bebidas). Não considere conceitos abstratos, pessoas, animais vivos ou paisagens.'
    ),
  productName: z.string().describe('Nome claro e específico do produto em português (UTF-8 puro, sem entidades HTML).'),
  productCategory: z
    .enum(categoryKeys)
    .describe('Categoria do produto para calibrar a régua ambiental comparativa (ex: electronics_hardware para placas de vídeo/eletrônicos).'),
  totalMassKg: z
    .number()
    .describe('Massa líquida realista de 1 unidade padrão do produto em quilogramas (kg). Ex: maçã = 0.18, camiseta = 0.20, garrafa 500ml = 0.52.'),
  materials: z
    .array(
      z.object({
        materialKey: z.enum(materialKeys).describe('Chave exata do material/alimento na tabela ACV.'),
        massKg: z.number().describe('Massa desse componente em quilogramas (kg).'),
        componentName: z.string().describe('Nome do componente/ingrediente em português (ex: "Garrafa PET", "Carne bovina").'),
      })
    )
    .describe('Lista de materiais ou ingredientes que compõem o produto.'),
  manufacturingProcess: z
    .enum(processKeys)
    .describe('Tipo de processo industrial/agrícola predominante para fabricar o produto.'),
  manufacturingRegion: z
    .enum(regionKeys)
    .describe('Matriz elétrica predominante da fabricação: "brazil" para produtos nacionais/agrícolas locais, "global" para manufaturados importados.'),
  transportLegs: z
    .array(
      z.object({
        mode: z.enum(transportKeys).describe('Modal de transporte.'),
        distanceKm: z.number().describe('Distância estimada desse trecho em quilômetros (km).'),
      })
    )
    .describe('Principais trechos logísticos da fábrica/fazenda até o consumidor.'),
  usePhase: z.object({
    electricityKwh: z
      .number()
      .describe('Consumo total de eletricidade durante toda a vida útil (kWh). Use 0 para alimentos ou itens sem consumo elétrico.'),
    waterLiters: z
      .number()
      .describe('Consumo direto de água durante a vida útil (litros, ex: lavagens de roupa). Use 0 quando não aplicável.'),
    region: z.enum(regionKeys).describe('Região de uso do consumidor (padrão "brazil").'),
  }),
  endOfLife: z.enum(endOfLifeKeys).describe('Cenário predominante de fim de vida / descarte do produto.'),
  economyScore: z
    .number()
    .describe('Pontuação de 0 a 100 para sustentabilidade econômica (durabilidade, reparabilidade, reutilização e custo-benefício circular).'),
  societyScore: z
    .number()
    .describe('Pontuação de 0 a 100 para impacto social (condições de trabalho na cadeia, comércio justo, impacto comunitário).'),
  qualitativeNotes: z
    .string()
    .describe('Justificativa técnica em português explicando os materiais identificados, premissas de massa/uso e principais pontos de atenção (hotspots).'),
});

export type LcaInventory = z.infer<typeof LcaInventorySchema>;

/**
 * Schema final de saída compartilhado entre a UI e os fluxos de imagem e texto.
 */
export const SustainabilityAnalysisOutputSchema = z.object({
  isProduct: z.boolean(),
  productName: z.string(),
  carbonFootprint: z.number(),
  waterFootprint: z.number(),
  energeticFootprint: z.number(),
  ecologicalFootprint: z.number(),
  landUse: z.number(),
  environmentalImpactDescription: z.string(),
  economyScore: z.number(),
  societyScore: z.number(),
  environmentScore: z.number(),
  totalScore: z.number(),
  sustainabilityCategory: z.string(),
});

export type SustainabilityAnalysisOutput = z.infer<typeof SustainabilityAnalysisOutputSchema>;

export const LCA_PROMPT_INSTRUCTIONS = `Você é um engenheiro especialista em Análise de Ciclo de Vida (ACV / ISO 14040) e Inventário de Ciclo de Vida (ICV).
Sua função NÃO é chutar números finais de pegadas — você deve extrair um Inventário de Ciclo de Vida (ICV) realista e fisicamente consistente para 1 unidade padrão do produto, que será calculado matematicamente pelo sistema usando fatores científicos (IPCC, Ecoinvent, Water Footprint Network, Poore & Nemecek).

Regras obrigatórias de consistência física e formatação:
0. Escreva TODOS os textos em português padrão com acentuação correta (ex.: produção, água, vídeo, eletrônico), em texto puro UTF-8, sem usar entidades ou códigos HTML.
1. Primeiro verifique se trata-se de um produto comercializável (incluindo alimentos, bebidas, roupas, eletrônicos, hardware, embalagens). Se não for, retorne \`isProduct: false\` com listas vazias e zeros.
2. **Categoria (\`productCategory\`)**: selecione a categoria mais fiel ao produto (ex: placas de vídeo, processadores, smartphones e notebooks devem usar \`electronics_hardware\`).
3. **Massa realista (\`totalMassKg\`)**: informe a massa real de 1 unidade típica em kg (ex: maçã = 0.18, lata de refrigerante 350ml = 0.365, camiseta algodão = 0.20, calça jeans = 0.65, smartphone = 0.19, placa de vídeo = 0.85, notebook = 1.6, hambúrguer artesanal = 0.28).
4. **Conservação de massa (\`materials\`)**: a soma dos \`massKg\` dos materiais/ingredientes deve corresponder de forma realista a \`totalMassKg\`. Escolha sempre a \`materialKey\` mais exata da tabela permitida.
   - Para alimentos compostos (ex: pizza, pastel, hambúrguer), decomponha nos ingredientes reais (farinha/massa, carne, queijo, óleo, vegetais) com suas massas em kg.
   - Para eletrônicos e hardware, separe chassi/dissipador (alumínio/cobre/plástico), bateria (se houver), placa PCB/semicondutores e tela (se houver).
5. **Manufatura e Transporte**: escolha o processo industrial e os trechos de transporte coerentes com a origem típica do produto (ex: alimentos locais ~300–800 km rodoviário; eletrônicos importados ~15.000 km marítimo + ~600 km rodoviário).
6. **Fase de Uso**:
   - Se a descrição pedir escopo apenas de produção/fabricação, defina \`electricityKwh: 0\` e \`waterLiters: 0\`.
   - Para componentes internos de PC (como placas de vídeo/CPUs) sem especificação de jornada de uso, considere escopo de produção (\`electricityKwh: 0\`), ou informe apenas se o uso contínuo for explicitamente pedido.
   - Para eletrônicos finais de consumo com uso especificado: \`Potência média (kW) × Horas totais de uso\`.
   - Para roupas: considere a fração por peça das lavagens ao longo da vida útil (ex: ~160 L de água e ~1.6 kWh atribuídos a uma camiseta).
   - Alimentos e descartáveis: \`electricityKwh: 0\`, \`waterLiters: 0\`.
7. **Escores (\`economyScore\` e \`societyScore\`)**: avalie de 0 a 100 com rigor técnico (0 = péssimo, 100 = excelente) e forneça \`qualitativeNotes\` claras em português explicando as premissas adotadas.`;
