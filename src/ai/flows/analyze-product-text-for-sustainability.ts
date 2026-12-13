'use server';

/**
 * @fileOverview Analyzes a product name and description for sustainability information.
 *
 * - analyzeProductText - A function that handles the product name analysis process.
 * - AnalyzeProductTextInput - The input type for the analyzeProductText function.
 * - AnalyzeProductImageOutput - The return type for the analyzeProductText function (shared with image analysis).
 */

import { ai } from '@/ai/genkit';
import { calculateLcaFromInventory } from '@/ai/lca/calculator';
import {
  LCA_PROMPT_INSTRUCTIONS,
  LcaInventorySchema,
  SustainabilityAnalysisOutputSchema,
  type SustainabilityAnalysisOutput,
} from '@/ai/lca/schema';
import { runPromptWithFallback } from '@/ai/model-fallback';
import { z } from 'genkit';

const AnalyzeProductTextInputSchema = z.object({
  productName: z.string().describe('The name of a product.'),
  productDescription: z.string().optional().describe('A description of the product.'),
});
export type AnalyzeProductTextInput = z.infer<typeof AnalyzeProductTextInputSchema>;

export async function analyzeProductText(
  input: AnalyzeProductTextInput
): Promise<SustainabilityAnalysisOutput> {
  return analyzeProductTextFlow(input);
}

const analyzeProductTextPrompt = ai.definePrompt({
  name: 'analyzeProductTextPrompt',
  input: { schema: AnalyzeProductTextInputSchema },
  output: { schema: LcaInventorySchema },
  config: { temperature: 0.1 },
  prompt: `${LCA_PROMPT_INSTRUCTIONS}

Dados do produto para extrair o Inventário de Ciclo de Vida:
- Nome do produto: {{{productName}}}
- Descrição: {{{productDescription}}}`,
});

const analyzeProductTextFlow = ai.defineFlow(
  {
    name: 'analyzeProductTextFlow',
    inputSchema: AnalyzeProductTextInputSchema,
    outputSchema: SustainabilityAnalysisOutputSchema,
  },
  async (input) => {
    const output = await runPromptWithFallback(analyzeProductTextPrompt, input);
    return calculateLcaFromInventory(output);
  }
);
