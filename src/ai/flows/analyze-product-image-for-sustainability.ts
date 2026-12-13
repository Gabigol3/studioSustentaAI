'use server';

/**
 * @fileOverview Analyzes a product image for sustainability information.
 *
 * - analyzeProductImage - A function that handles the product image analysis process.
 * - AnalyzeProductImageInput - The input type for the analyzeProductImage function.
 * - AnalyzeProductImageOutput - The return type for the analyzeProductImage function.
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

const AnalyzeProductImageInputSchema = z.object({
  productDataUri: z
    .string()
    .describe(
      "A photo of a product, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AnalyzeProductImageInput = z.infer<typeof AnalyzeProductImageInputSchema>;

export type AnalyzeProductImageOutput = SustainabilityAnalysisOutput;

export async function analyzeProductImage(
  input: AnalyzeProductImageInput
): Promise<AnalyzeProductImageOutput> {
  return analyzeProductImageFlow(input);
}

const analyzeProductImagePrompt = ai.definePrompt({
  name: 'analyzeProductImagePrompt',
  input: { schema: AnalyzeProductImageInputSchema },
  output: { schema: LcaInventorySchema },
  config: { temperature: 0.1 },
  prompt: `${LCA_PROMPT_INSTRUCTIONS}

Analise a imagem abaixo para identificar o produto e extrair o Inventário de Ciclo de Vida:
Imagem do produto: {{media url=productDataUri}}`,
});

const analyzeProductImageFlow = ai.defineFlow(
  {
    name: 'analyzeProductImageFlow',
    inputSchema: AnalyzeProductImageInputSchema,
    outputSchema: SustainabilityAnalysisOutputSchema,
  },
  async (input) => {
    const output = await runPromptWithFallback(analyzeProductImagePrompt, input);
    return calculateLcaFromInventory(output);
  }
);
