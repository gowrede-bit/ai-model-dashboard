/**
 * The gateway each provider is probed at.
 *
 * ## Why this file is here and not in `src/` or `server/`
 *
 * Two very different pieces of code need this table, and they must not disagree:
 *
 * - the **browser**, which measures the gateways live for the dashboard's sweep;
 * - the **server**, which measures them on a schedule to write the history behind
 *   `/status`.
 *
 * If the two had separate lists, the page would show a history of one set of gateways and
 * the dashboard would measure another, and the site would be reporting on providers it never
 * checked. So there is one file, and both import it.
 *
 * It is plain `.mjs` because the server runs under bare `node` with no build step, and a
 * `.d.mts` beside it gives the TypeScript side its types.
 *
 * ## What the URLs are
 *
 * Each one is a URL that answers **without an API key**, so the measurement costs nothing
 * and can be made as often as the history needs. Where a provider publishes a status feed,
 * that is used. Where it does not, the endpoint that lists its models is used instead.
 *
 * Two of them are worth calling out:
 *
 * - **Google** is `/v1beta/models`, not the bare root. The root answers 404, so probing it
 *   measured a missing page rather than the API — and a 404 on a gateway is exactly the kind
 *   of false reading this project exists to avoid.
 * - **Microsoft** is `api.cognitive.microsoft.com`, which answers `200 Service Operational`
 *   without a key — it is Azure's own health response. The hostname the catalogue used,
 *   `models.inference.ai.azure.com`, **does not resolve at all**, so every reading for Azure
 *   was "the host could not be found" dressed up as a degraded provider.
 * - **Ollama and LM Studio** are on localhost. They are not providers, they are runtimes the
 *   reader may have running, and they are recorded separately from the hosted ones for that
 *   reason: "your local runtime answered" is not "the provider was up".
 */

/**
 * The gateway URL for each provider.
 *
 * @type {Record<string, string>}
 */
export const PROVIDER_PING_TARGETS = {
  openai: 'https://status.openai.com/api/v2/status.json',
  anthropic: 'https://status.claude.com/api/v2/status.json',
  google: 'https://generativelanguage.googleapis.com/v1beta/models',
  groq: 'https://api.groq.com/openai/v1/models',
  deepseek: 'https://api.deepseek.com',
  openrouter: 'https://openrouter.ai/api/v1/models',
  mistral: 'https://api.mistral.ai/v1/models',
  together: 'https://api.together.xyz/v1/models',
  perplexity: 'https://api.perplexity.ai',
  nvidia_nim: 'https://integrate.api.nvidia.com/v1/models',
  minimax: 'https://api.minimaxi.com/v1/models',
  xai: 'https://api.x.ai/v1/models',
  qwen: 'https://dashscope.aliyuncs.com/compatible-mode/v1/models',
  microsoft: 'https://api.cognitive.microsoft.com/',
  cohere: 'https://api.cohere.com/v1/models',
  amazon: 'https://bedrock-runtime.us-east-1.amazonaws.com',
  zhipu: 'https://open.bigmodel.cn/api/paas/v4/models',
  moonshot: 'https://api.moonshot.cn/v1/models',
  yi: 'https://api.lingyiwanwu.com/v1/models',
  ollama: 'http://localhost:11434/api/tags',
  deepinfra: 'https://api.deepinfra.com/v1/openai/models',
  huggingface: 'https://router.huggingface.co/v1/models',
  novita: 'https://api.novita.ai/v3/openai/models',
  jina: 'https://api.jina.ai/v1/models',
  modelscope: 'https://api-inference.modelscope.cn/v1/models',
  featherless: 'https://api.featherless.ai/v1/models',
  deepgram: 'https://api.deepgram.com/v1/models',
  sambanova: 'https://api.sambanova.ai/v1/models',
  lmstudio: 'http://127.0.0.1:1234/v1/models',
  fireworks: 'https://api.fireworks.ai/inference/v1/models',
  cerebras: 'https://api.cerebras.ai/v1/models',
  siliconflow: 'https://api.siliconflow.cn/v1/models',
  z_ai: 'https://api.z.ai/api/paas/v4/models',
  volcengine_ark: 'https://ark.cn-beijing.volces.com/api/v3/models',
  tencent_hunyuan: 'https://api.hunyuan.cloud.tencent.com/v1/models',
  baidu_qianfan: 'https://qianfan.baidubce.com/v2/models',
  stability: 'https://api.stability.ai/v1/models',
  stepfun: 'https://api.stepfun.com/v1/models',
  parasail: 'https://api.parasail.io/v1/models',
  replicate: 'https://api.replicate.com/v1/models',
  hyperbolic: 'https://api.hyperbolic.xyz/v1/models',
  baichuan: 'https://api.baichuan-ai.com/v1/models',
  nebius: 'https://api.tokenfactory.nebius.com/v1/models',
  cloudflare: 'https://api.cloudflare.com/client/v4/',
  ibm: 'https://us-south.ml.cloud.ibm.com/ml/v1/foundation_model_specs',
  oracle_oci: 'https://inference.generativeai.us-chicago-1.oci.oraclecloud.com',
  google_vertex: 'https://us-central1-aiplatform.googleapis.com/v1/publishers/google/models',
  voyage: 'https://api.voyageai.com/v1/embeddings',
  elevenlabs: 'https://api.elevenlabs.io/v1/models',
  assemblyai: 'https://api.assemblyai.com/v2/models',
  blackforestlabs: 'https://api.bfl.ai/v1/models'
};

/**
 * The providers that are **runtimes on the reader's own machine**, rather than hosted
 * services.
 *
 * They are recorded, but they are kept apart: "your local runtime answered" is a fact about
 * the reader's machine, and putting it in the same column as "the provider was up" would say
 * something the site does not know.
 */
export const LOCAL_RUNTIME_PROVIDERS = new Set(['ollama', 'lmstudio']);
