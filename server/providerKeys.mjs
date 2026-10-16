/**
 * Where the server looks for provider credentials.
 *
 * Three sources, in priority order:
 *
 *  1. The key the browser sent with the request. It already lives in the user's `localStorage`
 *     and is already sent straight to the provider, so routing it through `127.0.0.1` adds no
 *     exposure — and it means the existing "API Keys & Config" panel keeps working unchanged.
 *  2. The machine vault (`keyVault.mjs`). This is the key the user typed in *some* browser on
 *     this laptop; it is here so the next browser, and any headless run, already has it.
 *  3. A `.env` file next to `package.json`. Hand-configured and static, so it loses to the vault
 *     — which is the store the app itself writes and the one the user just edited.
 *
 * Several providers are known by more than one variable name across their own docs, so each
 * provider lists the names we accept, most specific first.
 */
import { vaultKeyFor } from './keyVault.mjs';

const ENV_KEY_NAMES = {
  openai: ['OPENAI_API_KEY'],
  anthropic: ['ANTHROPIC_API_KEY'],
  google: ['GOOGLE_API_KEY', 'GEMINI_API_KEY', 'GOOGLE_GENERATIVE_AI_API_KEY'],
  groq: ['GROQ_API_KEY'],
  deepseek: ['DEEPSEEK_API_KEY'],
  openrouter: ['OPENROUTER_API_KEY'],
  mistral: ['MISTRAL_API_KEY'],
  together: ['TOGETHER_API_KEY'],
  perplexity: ['PERPLEXITY_API_KEY'],
  nvidia_nim: ['NVIDIA_API_KEY', 'NVIDIA_NIM_API_KEY'],
  minimax: ['MINIMAX_API_KEY'],
  xai: ['XAI_API_KEY'],
  qwen: ['DASHSCOPE_API_KEY', 'QWEN_API_KEY'],
  microsoft: ['GITHUB_TOKEN', 'GITHUB_MODELS_TOKEN'],
  cohere: ['COHERE_API_KEY'],
  zhipu: ['ZHIPU_API_KEY', 'GLM_API_KEY']
};

/** The `.env` key configured for a provider, or null when none is set. */
export function envKeyFor(providerId) {
  const names = ENV_KEY_NAMES[providerId];
  if (!names) return null;

  for (const name of names) {
    const value = process.env[name];
    if (typeof value === 'string' && value.trim() !== '') return value.trim();
  }
  return null;
}

/** Provider ids that have a key in `.env`. Names only — never the key itself. */
export function providersWithEnvKeys() {
  return Object.keys(ENV_KEY_NAMES).filter((id) => envKeyFor(id) !== null);
}

/**
 * The key to measure with: the caller's, else the machine vault's, else the environment's.
 *
 * Returns the source too, so the UI can say where a measurement's credential came from — a
 * measurement paid for by a vault key is not the same fact as one paid for by the caller's.
 */
export function resolveKey(providerId, requestKey) {
  if (typeof requestKey === 'string' && requestKey.trim() !== '') {
    return { key: requestKey.trim(), source: 'request' };
  }

  const fromVault = vaultKeyFor(providerId);
  if (fromVault) return { key: fromVault, source: 'vault' };

  const fromEnv = envKeyFor(providerId);
  if (fromEnv) return { key: fromEnv, source: 'env' };

  return { key: null, source: null };
}
