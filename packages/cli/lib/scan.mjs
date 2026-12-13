/**
 * Find the models a repository actually names.
 *
 * The scanner is deliberately conservative. It reads the files a model id is configured in, looks
 * for strings the catalogue already knows, and reports where each one was found. It does not
 * guess that `gpt-4` means `gpt-4o`, and it does not infer a stack from a README sentence unless
 * the sentence contains a real catalogue id.
 *
 * The output is the input to the same shared report the site and the MCP server use.
 */
import { readFile, readdir, stat } from 'node:fs/promises';
import { basename, join, relative, resolve } from 'node:path';

import { createCatalogueIndex, normalizeStack } from './stack.mjs';

const MAX_FILE_BYTES = 512 * 1024;
const MAX_FILES = 6000;

const SKIP_DIRS = new Set([
  '.git',
  '.hg',
  '.svn',
  'node_modules',
  'bower_components',
  'dist',
  'build',
  'out',
  'coverage',
  '.next',
  '.nuxt',
  '.svelte-kit',
  '.turbo',
  '.cache',
  '.parcel-cache',
  '.venv',
  'venv',
  'env',
  '__pycache__',
  'target',
  'vendor',
  '.idea',
  '.vscode',
  '.terraform',
  '.serverless'
]);

const SKIP_FILES = /(?:^|[/\\])(?:package-lock\.json|pnpm-lock\.yaml|yarn\.lock|bun\.lockb?|Cargo\.lock|poetry\.lock|composer\.lock|Gemfile\.lock|go\.sum|\.DS_Store)$/i;

/**
 * Files worth reading. This is a whitelist rather than "everything text": a checker that reads
 * every binary in a mono-repo is slow, and a checker that reads no configuration is useless.
 */
const READABLE = /\.(?:env|json|jsonc|json5|ya?ml|toml|ini|cfg|conf|properties|ts|tsx|js|jsx|mjs|cjs|py|go|rs|java|kt|kts|rb|php|sh|bash|zsh|fish|md|mdx|txt|tf|hcl|dockerfile)$/i;
const READABLE_BASENAMES = new Set([
  'Dockerfile',
  'Makefile',
  'Procfile',
  'Gemfile',
  'Rakefile',
  'Jenkinsfile',
  'docker-compose.yml',
  'docker-compose.yaml',
  'compose.yml',
  'compose.yaml'
]);
const ENV_FILE = /^(?:\.env(?:\..+)?|.+\.env)$/i;

/** A quoted string, an env-style assignment after `model`, or a URL-ish path segment. */
const QUOTED = /["'`]([^"'`\r\n]{2,160})["'`]/g;
const MODEL_ASSIGNMENT =
  /\b(?:model|model_id|modelId|model_name|modelName|deployment|deployment_name|deploymentName)\s*[:=]\s*["']?([A-Za-z0-9][A-Za-z0-9._:/@-]{1,159})/gi;
const ENV_ASSIGNMENT =
  /^\s*[A-Z0-9_]*(?:MODEL|MODELS)[A-Z0-9_]*\s*=\s*["']?([A-Za-z0-9][A-Za-z0-9._:/@,-]{1,159})["']?\s*$/gim;
const KNOWN_PREFIX =
  /\b(?:gpt|chatgpt|o[1-9]|claude|gemini|gemma|llama|mistral|mixtral|qwen|deepseek|grok|command|phi|yi|glm|kimi|sonar|nova|titan|jamba|dbrx|solar|hermes|wizardlm|openchat|zephyr|falcon|starcoder|codestral|magistral|ministral|pixtral|devstral|seed|hunyuan|ernie|baichuan|internlm|minicpm|olmo|granite|nemotron|reka|aya|exaone|arctic|snowflake|fin|jw|longcat|ling|step|k2|kat|mimo|dots|glm|minimax|hailuo|abab|spark|sensechat|telechat|skywork|openbmb|codegemma|codeqwen|codex|davinci|babbage|ada|curie|whisper|tts|embed|rerank)[A-Za-z0-9._:/@-]*\b/i;

function isReadable(name) {
  return READABLE.test(name) || READABLE_BASENAMES.has(name) || ENV_FILE.test(name);
}

function lineOf(text, index) {
  let line = 1;
  for (let i = 0; i < index && i < text.length; i += 1) {
    if (text.charCodeAt(i) === 10) line += 1;
  }
  return line;
}

/** Every plausible model token in one file, in source order. */
function candidatesIn(text) {
  const found = [];
  for (const regex of [QUOTED, MODEL_ASSIGNMENT, ENV_ASSIGNMENT]) {
    regex.lastIndex = 0;
    let match;
    while ((match = regex.exec(text)) !== null) {
      const value = (match[1] ?? '').trim();
      if (value === '' || value.length > 160) continue;
      found.push({ value, at: match.index });
    }
  }
  return found.sort((a, b) => a.at - b.at);
}

/**
 * Resolve a token to a catalogue entry.
 *
 * `openai/gpt-4o-mini` is a real OpenRouter id and resolves directly; `gpt-4o-mini` inside
 * `models/gpt-4o-mini` resolves after the prefix is stripped. The provider-prefixed spelling
 * `anthropic:claude-sonnet-4-5` resolves after the colon. Nothing else is guessed.
 */
function resolveToken(index, token) {
  const clean = token.trim().replace(/^['"`]|['"`]$/g, '');
  if (clean === '') return null;
  const variants = new Set([clean]);
  const colon = clean.indexOf(':');
  if (colon > 0) variants.add(clean.slice(colon + 1));
  if (clean.startsWith('models/')) variants.add(clean.slice(7));
  if (clean.includes('/')) variants.add(clean.slice(clean.lastIndexOf('/') + 1));
  variants.add(clean.replace(/^\/+|\/+$/g, ''));
  for (const variant of variants) {
    const entry = index.get(variant);
    if (entry) return entry;
  }
  return null;
}

async function walk(root) {
  const files = [];
  let examined = 0;

  async function visit(directory) {
    if (files.length >= MAX_FILES) return;
    let entries;
    try {
      entries = await readdir(directory, { withFileTypes: true });
    } catch {
      return;
    }
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (files.length >= MAX_FILES) return;
      const absolute = join(directory, entry.name);
      if (entry.isSymbolicLink()) continue;
      if (entry.isDirectory()) {
        if (SKIP_DIRS.has(entry.name)) continue;
        await visit(absolute);
        continue;
      }
      if (!entry.isFile()) continue;
      if (SKIP_FILES.test(absolute)) continue;
      if (!isReadable(entry.name)) continue;
      examined += 1;
      files.push(absolute);
    }
  }

  await visit(root);
  return { files, examined };
}

/**
 * Read an optional stack declaration.
 *
 * `modelpulse.stack.json` is the one file whose contents are taken as an instruction rather than
 * as evidence: if a repository says these are the models it ships on, the check reports those
 * models even when the search finds none of them in the source.
 */
async function readStackFile(root) {
  for (const relativePath of ['modelpulse.stack.json', '.modelpulse/stack.json', '.modelpulse.json']) {
    const path = join(root, relativePath);
    try {
      const info = await stat(path);
      if (!info.isFile() || info.size > MAX_FILE_BYTES) continue;
      const parsed = JSON.parse(await readFile(path, 'utf8'));
      if (!parsed || typeof parsed !== 'object') continue;
      return { path: relativePath, stack: normalizeStack(parsed) };
    } catch {
      // Not present, or not ours. The scan continues without it.
    }
  }
  return null;
}

/**
 * Scan a repository.
 *
 * @param {string} root
 * @param {{catalogue?: Array<object>, name?: string}} options
 */
export async function scanRepository(root, { catalogue = null, name = null } = {}) {
  const absoluteRoot = resolve(root);
  const index = createCatalogueIndex(catalogue ?? (await import('./catalogue.mjs')).loadCatalogue());
  const declaration = await readStackFile(absoluteRoot);
  const walked = await walk(absoluteRoot);

  const byModel = new Map();
  let unreadable = 0;

  for (const file of walked.files) {
    let text;
    try {
      const info = await stat(file);
      if (info.size > MAX_FILE_BYTES) {
        unreadable += 1;
        continue;
      }
      const buffer = await readFile(file);
      // A NUL in the first block means binary. Minified bundles are one enormous line; they are
      // generated output, not configuration, and reading them finds every model the catalogue has.
      if (buffer.subarray(0, 4096).includes(0)) continue;
      text = buffer.toString('utf8');
      if (text.length > 0 && text.split('\n', 1)[0].length > 20_000) continue;
    } catch {
      unreadable += 1;
      continue;
    }

    const seenInFile = new Set();
    for (const candidate of candidatesIn(text)) {
      const entry = resolveToken(index, candidate.value);
      if (!entry || seenInFile.has(entry.id)) continue;
      // The token must look like a model reference, not merely resolve. Short ids such as `ada`
      // are real catalogue entries and also ordinary words; requiring either a known prefix or a
      // model-shaped separator keeps prose from becoming a false positive.
      if (!KNOWN_PREFIX.test(candidate.value) && !/[._:/]/.test(candidate.value) && candidate.value !== entry.id) {
        continue;
      }
      seenInFile.add(entry.id);
      const relativePath = relative(absoluteRoot, file) || basename(file);
      const locations = byModel.get(entry.id) ?? [];
      locations.push({ file: relativePath, line: lineOf(text, candidate.at), token: candidate.value });
      byModel.set(entry.id, locations);
    }
  }

  const declared = declaration?.stack?.models?.length ? declaration.stack.models : null;
  const models = declared
    ? declared.map((member) => member.id)
    : [...byModel.keys()];

  return {
    root: absoluteRoot,
    name: name ?? declaration?.stack?.name ?? basename(absoluteRoot) ?? 'My stack',
    declaredBy: declaration?.path ?? null,
    filesScanned: walked.files.length,
    filesExamined: walked.examined,
    unreadable,
    models,
    locations: Object.fromEntries(byModel),
    truncated: walked.files.length >= MAX_FILES
  };
}
