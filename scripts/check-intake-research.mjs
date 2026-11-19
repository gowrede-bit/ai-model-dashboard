#!/usr/bin/env node
/**
 * Intake research validator.
 *
 * Run:  node scripts/check-intake-research.mjs [--json] [--strict]
 *
 * WHAT IT CHECKS
 * That every applied fact can be traced to a fetched vendor page and to the exact quote stored
 * with it; that the quote states the value (the same check the writer ran); that a fact is only
 * applied to an absent, model-intrinsic field; that vendor-direct rate limits and prices stayed
 * in the dossier and never became the gateway row's terms; and that every gap is stated rather
 * than filled.
 *
 * It cannot re-read the page. The quote check here is a second, offline check of the relationship
 * between value and quote; the `pageHash` and `pageChars` make the original reading reproducible,
 * and a future `--fetch` pass can compare them. A checker that silently trusted the writer's
 * "verified" flag would be decoration.
 *
 * `--strict` also fails when an intake row has no research record at all. The daily chain uses
 * the default, because a row can be new and still waiting for its turn.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import {
  INTRINSIC_FIELDS,
  MAX_VENDOR_ENTRIES,
  PROVENANCED_FIELDS,
  alignLimitColumns,
  alignPriceColumns,
  cacheDirection,
  conditionInQuote,
  discountPairAgrees,
  familyAllowedFor,
  fieldPresent,
  hasVendorEntries,
  isPublisherModelCard,
  mentionsCacheCondition,
  numberSupportedByQuote,
  pageHasKind,
  parseMoneyCell,
  priceFieldForPath,
  pricePairs,
  profileFor,
  quoteNamesModel,
  sharedFamilyTokens,
  sourceAuthorityForUrl,
  stripVariantSuffix,
  tableRowHasUnexplainedFigures,
  tableRowIsTruncated,
  transposedTableFromPage,
  valueSupportedByQuote
} from './lib/catalogueResearch.mjs';
import { normaliseKey } from './lib/catalogueIntake.mjs';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const SNAPSHOT = join(ROOT, '.workbuddy-ai', 'research', 'intake-latest.json');
const TODAY = new Date().toISOString().slice(0, 10);

const GAP_VALUES = new Set([...INTRINSIC_FIELDS, 'vendorRateLimits', 'vendorPricing']);
const SOURCE_KINDS = new Set(['docs', 'model-card', 'rate-limits', 'pricing', 'hugging-face']);
const AUTHORITIES = new Set(['vendor', 'registry', 'secondary']);
/** The fields an intake row may name as unpublished, mirrored from `types/catalogue.ts`. */
const INTAKE_MISSING_FIELDS = new Set([
  'contextWindow',
  'modality',
  'knowledgeCutoff',
  'huggingFaceId',
  'maxOutputTokens',
  'description',
  'parameterSize',
  'rateLimits'
]);

function isoDate(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
}

function shortModelName(name) {
  return stripVariantSuffix(String(name ?? '').split(':').pop().trim());
}

function numeric(value) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0;
}

function positiveOrZero(value) {
  const number = Number(value);
  return Number.isFinite(number) && number >= 0;
}

/**
 * The entries in a vendor-direct field, checked for shape.
 *
 * The field is an array because a vendor may publish Start/Build/Scale tiers or standard/batch
 * prices, and collapsing them into one number would invent an offer. An object, an empty array,
 * or an absurdly long list is a structural problem and is reported as one.
 */
function vendorEntriesOf(value, where, field, note) {
  if (value === undefined) return [];
  if (!Array.isArray(value)) {
    note(`${where} · ${field}: must be an array, one entry per published tier/condition`);
    return [];
  }
  if (value.length === 0) {
    note(`${where} · ${field}: present but empty — omit the field and name the gap instead`);
    return [];
  }
  if (value.length > MAX_VENDOR_ENTRIES) {
    note(`${where} · ${field}: ${value.length} entries, more than the ${MAX_VENDOR_ENTRIES} allowed`);
  }
  return value.filter((entry, index) => {
    if (!entry || typeof entry !== 'object') {
      note(`${where} · ${field}[${index}]: entry is not an object`);
      return false;
    }
    if (typeof entry.quote !== 'string' || typeof entry.sourceUrl !== 'string') {
      note(`${where} · ${field}[${index}]: quote and sourceUrl are required`);
      return false;
    }
    return true;
  });
}

async function main() {
  const asJson = process.argv.includes('--json');
  const strict = process.argv.includes('--strict');

  const [{ CATALOGUE_INTAKE: intake }, { CATALOGUE_INTAKE_RESEARCH: research }] = await Promise.all([
    import(pathToFileURL(join(ROOT, 'src', 'data', 'catalogueIntake.ts')).href),
    import(pathToFileURL(join(ROOT, 'src', 'data', 'catalogueIntakeResearch.ts')).href)
  ]);

  const rows = intake?.rows ?? [];
  const records = research?.records ?? [];
  const rowByFamily = new Map(rows.map((row) => [normaliseKey(row.registryId), row]));
  const rowByModel = new Map(rows.map((row) => [row.model.id, row]));
  const problems = [];
  const note = (message) => problems.push(message);

  // The same family rule the writer used: a family name only one catalogue model carries may
  // stand in for the model's own name in a quote; a shared one may not.
  const catalogueNames = rows.map((row) => row?.model?.shortName ?? row?.model?.name ?? '');
  try {
    const { MODELS_DATA } = await import(
      pathToFileURL(join(ROOT, 'src', 'data', 'modelsData.ts')).href
    );
    for (const model of MODELS_DATA ?? []) catalogueNames.push(model?.shortName ?? model?.name ?? '');
  } catch {
    note('research: the curated catalogue could not be read — family names were checked against the intake rows alone');
  }
  const sharedFamilies = sharedFamilyTokens(catalogueNames);

  // ── the dossier's own shape ─────────────────────────────────────────────────────────────
  if (typeof research?.scope !== 'string' || research.scope.trim().length < 40) {
    note('research: scope is missing or too short to state what the dossier covers');
  }
  if (!research?.generatedAt || Number.isNaN(Date.parse(research.generatedAt))) {
    note('research: generatedAt is not a readable timestamp');
  }
  if (!Number.isInteger(research?.modelBudget) || research.modelBudget <= 0) {
    note('research: modelBudget must be a positive integer');
  }
  if (!Number.isInteger(research?.refreshDays) || research.refreshDays <= 0) {
    note('research: refreshDays must be a positive integer');
  }
  if (!Number.isInteger(research?.considered) || research.considered < 0) {
    note('research: considered must be a non-negative integer');
  }
  if (records.length > (research?.considered ?? 0)) {
    note('research: more records than considered rows — the dossier covers rows the intake did not have');
  }

  const seenFamilies = new Set();
  const seenModels = new Set();
  for (const record of records) {
    const where = `record:${record?.registryId ?? record?.familyKey ?? 'unknown'}`;
    if (!record || typeof record !== 'object') {
      note('research: a record is not an object');
      continue;
    }
    if (!record.registryId || !record.familyKey || !record.modelId) {
      note(`${where}: registryId, familyKey and modelId are all required`);
      continue;
    }
    if (record.familyKey !== normaliseKey(record.registryId)) {
      note(`${where}: familyKey does not match the registry id — a variant swap would orphan it`);
    }
    if (seenFamilies.has(record.familyKey)) note(`${where}: duplicate familyKey`);
    if (seenModels.has(record.modelId)) note(`${where}: duplicate modelId`);
    seenFamilies.add(record.familyKey);
    seenModels.add(record.modelId);

    if (!isoDate(record.researchedAt) || record.researchedAt > TODAY) {
      note(`${where}: researchedAt is not a past/readable YYYY-MM-DD date`);
    }
    if (!['researched', 'partial', 'not-found', 'extraction-failed'].includes(record.status)) {
      note(`${where}: unknown status "${record.status}"`);
    }
    if (!Array.isArray(record.sources)) note(`${where}: sources must be an array`);
    if (!Array.isArray(record.facts)) note(`${where}: facts must be an array`);
    if (!Array.isArray(record.rejected)) note(`${where}: rejected must be an array`);
    if (!Array.isArray(record.gaps)) note(`${where}: gaps must be an array`);

    const row = rowByFamily.get(record.familyKey) ?? rowByModel.get(record.modelId);
    if (!row) {
      note(`${where}: no intake row for this research — the record would render nowhere`);
      continue;
    }
    if (row.model.id !== record.modelId) {
      note(`${where}: modelId ${record.modelId} does not match the row's ${row.model.id}`);
    }
    if (row.registryId !== record.registryId) {
      note(`${where}: registryId ${record.registryId} does not match the row's ${row.registryId}`);
    }
    if (row.model.name !== record.name) {
      note(`${where}: name "${record.name}" does not match the row's "${row.model.name}"`);
    }

    // ── the registry reading, and what research was allowed to fill ───────────────────────
    if (!Array.isArray(row.registryMissing)) {
      note(`${where}: row has no registryMissing list — research cannot tell the registry's gaps from its own`);
    } else {
      for (const field of row.registryMissing) {
        if (!INTAKE_MISSING_FIELDS.has(field)) note(`${where}: registryMissing names unknown field "${field}"`);
      }
      for (const field of row.missing ?? []) {
        if (!INTAKE_MISSING_FIELDS.has(field)) note(`${where}: missing names unknown field "${field}"`);
        if (!row.registryMissing.includes(field)) {
          note(`${where}: missing names "${field}", which the registry did publish`);
        }
      }
    }

    // ── sources are re-checkable and authoritative ────────────────────────────────────────
    const sources = Array.isArray(record.sources) ? record.sources : [];
    const sourceByUrl = new Map();
    for (const source of sources) {
      const label = `${where} · source ${source?.url ?? 'unknown'}`;
      if (!source?.url || !/^https?:\/\//i.test(source.url)) note(`${label}: no usable https URL`);
      if (!isoDate(source?.readAt)) note(`${label}: readAt is not a readable date`);
      if (!AUTHORITIES.has(source?.authority)) note(`${label}: unknown authority "${source?.authority}"`);
      if (!SOURCE_KINDS.has(source?.kind)) note(`${label}: unknown page kind "${source?.kind}"`);
      // A page may serve more than one role (KT's model page is both docs and pricing). Every
      // kind it claims must be one this script knows, and the first kind must still be among
      // them, so a stored source cannot quietly widen what it is allowed to state.
      if (Array.isArray(source?.kinds)) {
        if (source.kinds.length === 0) note(`${label}: kinds is empty`);
        for (const kind of source.kinds) {
          if (!SOURCE_KINDS.has(kind)) note(`${label}: unknown page kind "${kind}"`);
        }
        if (source.kinds.length > 0 && !source.kinds.includes(source.kind)) {
          note(`${label}: kind "${source.kind}" is not among the kinds the page carries`);
        }
      }
      if (!/^[0-9a-f]{64}$/i.test(String(source?.pageHash ?? ''))) note(`${label}: pageHash is not a SHA-256`);
      if (!Number.isInteger(source?.pageChars) || source.pageChars < 200) note(`${label}: pageChars is implausibly small`);
      if (source?.authority === 'vendor') {
        const profile = profileFor(record.registryId);
        const actual = sourceAuthorityForUrl(source.url, profile);
        if (actual !== 'vendor') {
          note(`${label}: claims vendor authority, but the URL is not on the publisher's known domain`);
        }
      }
      if (source?.url) sourceByUrl.set(source.url.replace(/\/+$/, ''), source);
    }

    // A page that could not be read is recorded, not hidden. The record may name it, but it may
    // not claim to have read it, and it must say why it failed.
    if (record.failedPages !== undefined) {
      if (!Array.isArray(record.failedPages)) {
        note(`${where}: failedPages is not a list`);
      } else {
        for (const failed of record.failedPages) {
          const label = `${where} · failed page ${failed?.url ?? 'unknown'}`;
          if (!failed?.url || !/^https?:\/\//i.test(failed.url)) note(`${label}: no usable https URL`);
          if (!String(failed?.error ?? '').trim()) note(`${label}: no reason recorded`);
          if (failed?.url && sourceByUrl.has(failed.url.replace(/\/+$/, ''))) {
            note(`${label}: is recorded both as read and as unreadable`);
          }
        }
      }
    }

    const facts = Array.isArray(record.facts) ? record.facts : [];
    const factFields = new Set();
    // A page that is not about this model cannot state this model's facts. The page title says
    // whether it is; when it is not, the quote itself has to name the model.
    const modelName = shortModelName(row.model?.shortName ?? record.name);
    const allowFamily = familyAllowedFor(modelName, sharedFamilies);
    const namesModel = (text) => quoteNamesModel(text ?? '', modelName, { allowFamily });
    for (const fact of facts) {
      const label = `${where} · fact ${fact?.field ?? 'unknown'}`;
      if (!INTRINSIC_FIELDS.includes(fact?.field)) {
        note(`${label}: not a model-intrinsic field`);
        continue;
      }
      if (factFields.has(fact.field)) note(`${label}: duplicate fact for one field`);
      factFields.add(fact.field);
      if (fact.field !== 'officialDocUrl'
          && Array.isArray(row.registryMissing)
          && !row.registryMissing.includes(fact.field)) {
        note(`${label}: the registry published this field — research may only fill what it left empty`);
      }

      const sourceUrl = String(fact?.sourceUrl ?? '').replace(/\/+$/, '');
      const source = sourceByUrl.get(sourceUrl);
      if (!source) {
        note(`${label}: quote source ${fact?.sourceUrl || '(none)'} is not among the fetched pages`);
        continue;
      }
      if (source.authority !== 'vendor') {
        note(`${label}: applied from a ${source.authority} source — only the publisher can establish this`);
      }
      if (!Number.isInteger(fact?.quote?.length) || fact.quote.length < 20 || fact.quote.length > 600) {
        note(`${label}: quote must be 20–600 characters, quoted exactly from the page`);
      }
      if (fact.field !== 'officialDocUrl'
          && !namesModel(source.title)
          && !namesModel(fact.quote)) {
        note(`${label}: neither the page nor the quote names this model`);
      }
      if (fact.field !== 'officialDocUrl') {
        if (!valueSupportedByQuote(fact.field, fact.value, fact.quote ?? '')) {
          note(`${label}: the stored quote does not state the stored value`);
        }
        if (fieldPresent(row.model, fact.field) && String(row.model[fact.field]) !== String(fact.value)) {
          note(`${label}: row states a different value — research must not overwrite a registry reading`);
        }
        if (String(row.model[fact.field]) !== String(fact.value)) {
          note(`${label}: value was not applied to the row`);
        }
        if (PROVENANCED_FIELDS.has(fact.field)) {
          const provenance = row.model.provenance?.[fact.field];
          if (!provenance) {
            note(`${label}: row has no provenance entry for an applied fact`);
          } else {
            if (provenance.url?.replace(/\/+$/, '') !== sourceUrl) {
              note(`${label}: provenance points at ${provenance.url}, not the quote source`);
            }
            if (provenance.authority !== 'vendor') {
              note(`${label}: provenance authority is "${provenance.authority}", not "vendor"`);
            }
            if (!isoDate(provenance.readAt)) note(`${label}: provenance has no re-checkable date`);
            if (provenance.readAt !== source.readAt) {
              note(`${label}: provenance date and source date disagree`);
            }
          }
        }
      } else {
        if (row.model.officialDocUrl !== fact.value) note(`${label}: officialDocUrl was not applied`);
        if (String(fact.value).replace(/\/+$/, '') !== sourceUrl) {
          note(`${label}: officialDocUrl is not the page that was fetched`);
        }
        // The documentation link has to be the publisher's own page about this model: a
        // documentation page, a model-card page, or the publisher's own model card whose
        // repository name names this model. Nothing else may stand for it.
        const card = isPublisherModelCard(source, modelName, { slug: row?.registryId });
        if (!pageHasKind(source, 'docs') && !pageHasKind(source, 'model-card') && !card) {
          note(`${label}: official documentation points at a ${source.kind} page`);
        }
        if (!row.model.officialDocUrl) note(`${label}: row has no officialDocUrl`);
        // The quote is what makes the link checkable: it has to name the model whose page this is.
        if (!namesModel(fact.quote ?? '')) {
          note(`${label}: the quote does not name this model`);
        }
      }
    }

    // ── the vendor's own offer stays in the dossier ────────────────────────────────────────
    const rateLimitEntries = vendorEntriesOf(record.vendorRateLimits, where, 'vendorRateLimits', note);
    for (const limits of rateLimitEntries) {
      const source = sourceByUrl.get(String(limits.sourceUrl ?? '').replace(/\/+$/, ''));
      const label = `${where} · vendorRateLimits`;
      if (!source) {
        note(`${label}: source page was not fetched`);
        continue;
      }
      if (source.authority !== 'vendor' || !pageHasKind(source, 'rate-limits')) {
        note(`${label}: only a vendor rate-limit page may state a vendor rate limit`);
      }
      if (!Number.isInteger(limits.quote?.length) || limits.quote.length < 20 || limits.quote.length > 600) {
        note(`${label}: quote must be 20–600 characters`);
      }
      if (!quoteNamesModel(limits.quote ?? '', modelName, { allowFamily })
          && !namesModel(source.title)) {
        note(`${label}: quote does not name this model, so the row could belong to a sibling`);
      }
      for (const field of ['rpm', 'rpd', 'tpm', 'inputTpm', 'outputTpm', 'concurrent']) {
        if (limits[field] === undefined) continue;
        if (!numeric(limits[field]) || !numberSupportedByQuote(limits[field], limits.quote ?? '')) {
          note(`${label}.${field}: number is not supported by the quote`);
        }
      }
      // When the quote is a table row this script can read, the page's own columns say what
      // each rate is: a rate filed under the wrong column, or a column the extractor skipped,
      // is caught here rather than shown to a reader.
      const columns = alignLimitColumns(limits.quote ?? '', modelName, { allowFamily });
      if (columns.length > 0) {
        for (const column of columns) {
          if (limits[column.field] === undefined) {
            note(`${label}: the page's "${column.label}" column states ${column.value}, but no ${column.field} rate is stored`);
            continue;
          }
          if (limits[column.field] !== column.value) {
            note(`${label}.${column.field}: the page's "${column.label}" column states ${column.value}, not ${limits[column.field]}`);
          }
        }
      }
    }
    if (rateLimitEntries.length > 0) {
      const bySource = new Map();
      for (const limits of rateLimitEntries) {
        const key = String(limits.sourceUrl ?? '').replace(/\/+$/, '');
        bySource.set(key, [...(bySource.get(key) ?? []), limits]);
      }
      for (const [url, entries] of bySource) {
        if (entries.length < 2) continue;
        for (const limits of entries) {
          if (!limits.tier) {
            note(`${where} · vendorRateLimits: ${entries.length} tiers share ${url} but one entry has no tier label`);
          }
        }
      }
      const rowLimits = row.model.rateLimits ?? {};
      for (const field of ['rpm', 'rpd', 'tpm', 'concurrent', 'monthlyQuota', 'inputTpm', 'outputTpm']) {
        if (rowLimits[field] !== undefined) {
          note(`${where}: vendor rate limit "${field}" leaked onto the gateway row`);
        }
      }
      if (rowLimits.source && rowLimits.source.authority === 'vendor') {
        note(`${where}: gateway row cites a vendor rate-limit page`);
      }
    }

    const priceEntries = vendorEntriesOf(record.vendorPricing, where, 'vendorPricing', note);
    for (const pricing of priceEntries) {
      const source = sourceByUrl.get(String(pricing.sourceUrl ?? '').replace(/\/+$/, ''));
      const label = `${where} · vendorPricing`;
      if (!source) {
        note(`${label}: source page was not fetched`);
        continue;
      }
      if (source.authority !== 'vendor' || !pageHasKind(source, 'pricing')) {
        note(`${label}: only a vendor pricing page may state a vendor price`);
      }
      if (!Number.isInteger(pricing.quote?.length) || pricing.quote.length < 20 || pricing.quote.length > 600) {
        note(`${label}: quote must be 20–600 characters`);
      }
      if (!quoteNamesModel(pricing.quote ?? '', modelName, { allowFamily })
          && !namesModel(source.title)) {
        note(`${label}: quote does not name this model`);
      }
      // A quote that stops in the middle of its table row holds the row's first numbers but the
      // last headings. No column pairing is possible, so no price may be filed from it.
      if (tableRowIsTruncated(pricing.quote ?? '', modelName, { allowFamily })) {
        note(`${label}: quote stops in the middle of the table row`);
      }
      // A discount record explains a cell that prints two figures: the publisher's own sentence
      // says which of them is the price on sale, and the arithmetic has to agree with it.
      const discount = pricing.discount;
      if (discount !== undefined) {
        if (!discount || typeof discount !== 'object') {
          note(`${label}: discount must be an object with a percent and the publisher's sentence`);
        } else {
          if (!Number.isFinite(Number(discount.percent)) || Number(discount.percent) <= 0) {
            note(`${label}: discount percent must be a positive number`);
          }
          if (typeof discount.quote !== 'string' || discount.quote.length < 20 || discount.quote.length > 600) {
            note(`${label}: discount quote must be 20–600 characters`);
          } else {
            if (!quoteNamesModel(discount.quote, modelName, { allowFamily })) {
              note(`${label}: discount quote does not name this model`);
            }
            if (!new RegExp(`${Number(discount.percent)}\\s*%`, 'i').test(discount.quote)) {
              note(`${label}: discount quote does not state ${discount.percent}%`);
            }
            if (!discountPairAgrees(pricing, discount.percent)) {
              note(`${label}: the quoted figures do not match the stated discount`);
            }
          }
        }
      }
      if (tableRowHasUnexplainedFigures(pricing.quote ?? '', modelName, { allowFamily, explained: Boolean(discount) })) {
        note(`${label}: the table row prints several figures for one column and does not say which applies`);
      }
      // When the page's own columns are readable they are the authority: a price the page never
      // printed under this row is a misreading, even if the number appears elsewhere in the row.
      const priceColumns = alignPriceColumns(pricing.quote ?? '', modelName, { allowFamily });
      if (priceColumns.length > 0) {
        const stated = new Set(priceColumns.map((column) => `${column.field}=${column.value}`));
        for (const pair of pricePairs(pricing)) {
          if (!stated.has(pair)) note(`${label}: the page's columns do not state ${pair} for this row`);
        }
      }
      // A table that prints the models as columns is read by position: the price has to be the
      // one this model's column holds.
      const transposed = transposedTableFromPage(pricing.quote ?? '', modelName, { allowFamily });
      if (transposed) {
        for (const pair of pricePairs(pricing)) {
          const [field, raw] = pair.split('=');
          const row = transposed.rows.find((candidate) => candidate.value !== undefined
            && parseMoneyCell(candidate.value) === Number(raw)
            && priceFieldForPath(candidate.path) === field);
          if (!row) note(`${label}: the page's columns do not state ${pair} for this model`);
        }
      }
      const condition = String(pricing.condition ?? '').toLowerCase();
      // "Input (uncached)" is the model's ordinary input price — the word "uncached" contains
      // "cache", and a price under that heading is not a cache rate. The Korean wording is read
      // the same way ("캐시 미사용" is the ordinary input price).
      const mentionsCache = mentionsCacheCondition(condition);
      const direction = cacheDirection(condition);
      if (mentionsCache && (pricing.inputPerMillion !== undefined || pricing.outputPerMillion !== undefined)) {
        note(`${label}: cache condition stored as an input/output price`);
      }
      if (!mentionsCache && (pricing.cacheReadPerMillion !== undefined || pricing.cacheWritePerMillion !== undefined)) {
        note(`${label}: cache rate stored under a non-cache condition`);
      }
      if (direction === 'read' && pricing.cacheWritePerMillion !== undefined) {
        note(`${label}: "${pricing.condition}" is a cache read rate, but the price is stored as a cache write`);
      }
      if (direction === 'write' && pricing.cacheReadPerMillion !== undefined) {
        note(`${label}: "${pricing.condition}" is a cache write rate, but the price is stored as a cache read`);
      }
      if (mentionsCache && direction === null
          && (pricing.cacheReadPerMillion !== undefined || pricing.cacheWritePerMillion !== undefined)) {
        note(`${label}: "${pricing.condition}" does not say whether it is a cache read or a cache write`);
      }
      if (pricing.condition
          && !conditionInQuote(pricing.condition, pricing.quote ?? '', {
            also: pricing.discount?.quote ? [pricing.discount.quote] : []
          })) {
        note(`${label}: condition label is not in the quote`);
      }
      for (const field of ['inputPerMillion', 'outputPerMillion', 'cacheReadPerMillion', 'cacheWritePerMillion']) {
        if (pricing[field] === undefined) continue;
        if (!positiveOrZero(pricing[field]) || !numberSupportedByQuote(pricing[field], pricing.quote ?? '')) {
          note(`${label}.${field}: number is not supported by the quote`);
        }
      }
    }
    if (priceEntries.length > 0) {
      const bySource = new Map();
      for (const pricing of priceEntries) {
        const key = String(pricing.sourceUrl ?? '').replace(/\/+$/, '');
        bySource.set(key, [...(bySource.get(key) ?? []), pricing]);
      }
      for (const [url, entries] of bySource) {
        if (entries.length < 2) continue;
        for (const pricing of entries) {
          if (!pricing.condition) {
            note(`${where} · vendorPricing: ${entries.length} conditions share ${url} but one entry has no condition label`);
          }
        }
      }
      // Two entries that share a label and state different rates leave the reader no way to tell
      // them apart, so neither may be published.
      const byLabel = new Map();
      for (const pricing of priceEntries) {
        const label = String(pricing.condition ?? '').trim().toLowerCase();
        if (!label) continue;
        const key = `${String(pricing.sourceUrl ?? '').replace(/\/+$/, '')}|${label}`;
        byLabel.set(key, [...(byLabel.get(key) ?? []), pricing]);
      }
      for (const [, entries] of byLabel) {
        if (entries.length < 2) continue;
        const rates = new Set(entries.map((pricing) => pricePairs(pricing).join('|')));
        if (rates.size < 2) continue;
        note(`${where} · vendorPricing: ${entries.length} entries share the label "${entries[0].condition}" and state different rates`);
      }
      if (row.model.pricing?.priceSource !== 'gateway') {
        note(`${where}: intake row price is not marked as a gateway listing`);
      }
      if (row.model.pricing?.source?.authority !== 'registry') {
        note(`${where}: intake row price citation is not the registry`);
      }
      for (const pricing of priceEntries) {
        if (row.model.pricing?.source?.url?.replace(/\/+$/, '') === String(pricing.sourceUrl).replace(/\/+$/, '')) {
          note(`${where}: vendor-direct pricing page became the gateway row's price source`);
        }
      }
    }

    // ── gaps are stated, and only for fields that are actually unknown ────────────────────
    const gaps = Array.isArray(record.gaps) ? record.gaps : [];
    for (const gap of gaps) {
      if (!GAP_VALUES.has(gap)) note(`${where}: unknown gap "${gap}"`);
    }
    for (const field of INTRINSIC_FIELDS) {
      const known = fieldPresent(row.model, field) || facts.some((fact) => fact.field === field);
      if (!known && !gaps.includes(field)) {
        note(`${where}: ${field} is unknown but not listed as a gap`);
      }
      if (known && gaps.includes(field)) {
        note(`${where}: ${field} is known but still listed as a gap`);
      }
    }
    if (!hasVendorEntries(record.vendorRateLimits) && !gaps.includes('vendorRateLimits')) {
      note(`${where}: vendor rate limits are unknown but not listed as a gap`);
    }
    if (!hasVendorEntries(record.vendorPricing) && !gaps.includes('vendorPricing')) {
      note(`${where}: vendor pricing is unknown but not listed as a gap`);
    }

    // ── status must describe what happened ───────────────────────────────────────────────
    if (record.status === 'researched'
        && facts.length === 0
        && !hasVendorEntries(record.vendorRateLimits)
        && !hasVendorEntries(record.vendorPricing)) {
      note(`${where}: status "researched" with no verified fact`);
    }
    if (record.status === 'not-found' && sources.length > 0) {
      note(`${where}: status "not-found" but pages were fetched`);
    }
    if (record.status === 'extraction-failed' && sources.length === 0) {
      note(`${where}: status "extraction-failed" without a fetched page`);
    }
    if (record.status === 'partial' && facts.length > 0) {
      note(`${where}: status "partial" but facts were verified`);
    }

    // ── rejections say why, so they are auditable ────────────────────────────────────────
    // The field may be empty: the extractor can emit a guess it cannot name, and the writer now
    // labels those "unknown". What a rejection must always carry is its reason — an unnamed
    // rejection with no explanation is the one shape that cannot be audited.
    for (const rejection of Array.isArray(record.rejected) ? record.rejected : []) {
      if (rejection?.field !== undefined && typeof rejection.field !== 'string') {
        note(`${where}: a rejection's field is not a string`);
      }
      if (!rejection?.reason || String(rejection.reason).length < 12) {
        note(`${where}: rejection for "${rejection?.field || 'unknown'}" has no usable reason`);
      }
    }
  }

  if (strict) {
    for (const row of rows) {
      if (!seenFamilies.has(normaliseKey(row.registryId))) {
        note(`intake:${row.registryId}: no research record (strict mode)`);
      }
    }
  }

  const byStatus = records.reduce((counts, record) => {
    counts[record.status] = (counts[record.status] ?? 0) + 1;
    return counts;
  }, {});
  const factCount = records.reduce((total, record) => total + (record.facts?.length ?? 0), 0);
  const sourceCount = records.reduce((total, record) => total + (record.sources?.length ?? 0), 0);
  const researched = records.filter((record) => (record.facts?.length ?? 0) > 0).length;

  const snapshot = {
    checkedAt: new Date().toISOString(),
    scope: research?.scope ?? null,
    intakeRows: rows.length,
    records: records.length,
    researched,
    sources: sourceCount,
    facts: factCount,
    byStatus,
    problems,
    entries: records
  };
  await mkdir(join(ROOT, '.workbuddy-ai', 'research'), { recursive: true });
  await writeFile(SNAPSHOT, JSON.stringify(snapshot, null, 2), 'utf8');

  if (asJson) {
    console.log(JSON.stringify({ intakeRows: rows.length, records: records.length, researched, facts: factCount, byStatus, problems }, null, 2));
  } else {
    console.log(`intake research — ${records.length} record(s) for ${rows.length} intake row(s)`);
    console.log(`  by status: ${JSON.stringify(byStatus)}`);
    console.log(`  evidence:  ${factCount} verified fact(s) from ${sourceCount} fetched page(s)`);
    console.log(`  coverage:  ${researched} of ${rows.length} intake row(s) have at least one verified fact`);
    if (problems.length) {
      console.log('');
      console.log(`  ${problems.length} PROBLEM(S):`);
      for (const problem of problems) console.log(`    - ${problem}`);
    } else {
      console.log('  quotes, provenance and gateway separation: OK');
    }
  }

  if (problems.length) process.exitCode = 1;
}

main().catch((error) => {
  console.error(`check-intake-research FAILED: ${error?.stack ?? error}`);
  process.exitCode = 1;
});
