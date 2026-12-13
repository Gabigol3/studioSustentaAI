import type { ExecutablePrompt, z } from 'genkit';

const FALLBACK_MODELS = [
  'googleai/gemini-3.5-flash-lite',
  'googleai/gemini-3.6-flash',
  'googleai/gemini-3.5-flash',
  'googleai/gemini-3.1-flash-lite',
  'googleai/gemini-flash-lite-latest',
] as const;

const isTransientOrUnavailableError = (err: unknown): boolean => {
  const message = err instanceof Error ? err.message : String(err);
  const normalized = message.toLowerCase();
  return (
    normalized.includes('503') ||
    normalized.includes('service unavailable') ||
    normalized.includes('high demand') ||
    normalized.includes('overloaded') ||
    normalized.includes('429') ||
    normalized.includes('404') ||
    normalized.includes('not found')
  );
};

/**
 * Executa um prompt Genkit tentando os modelos de fallback caso ocorra
 * indisponibilidade temporária (503 / alta demanda) ou indisponibilidade de modelo.
 */
export async function runPromptWithFallback<I, O extends z.ZodTypeAny>(
  prompt: ExecutablePrompt<I, O>,
  input: I
): Promise<z.infer<O>> {
  let lastError: unknown;

  for (const model of FALLBACK_MODELS) {
    try {
      const { output } = await prompt(input, { model });
      if (output != null) {
        return output;
      }
      lastError = new Error(`O modelo ${model} retornou uma resposta vazia.`);
    } catch (err) {
      lastError = err;
      if (!isTransientOrUnavailableError(err)) {
        throw err;
      }
      console.warn(`[Genkit] Modelo ${model} indisponível temporariamente, tentando próximo fallback...`);
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error('Todos os modelos de IA estão temporariamente indisponíveis.');
}
