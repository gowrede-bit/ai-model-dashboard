export type StackRisk = 'down' | 'retired' | 'deprecated' | 'degraded' | 'unverified' | 'healthy' | 'unknown';
export type StackLifecycle = 'active' | 'preview' | 'deprecated' | 'retired' | 'unverified';
export type ProviderStatus = 'operational' | 'degraded' | 'down' | 'unknown';

/** A model row as the shared core reads it, from either the seed catalogue or the digest. */
export interface CatalogueEntry {
  id: string;
  name: string;
  shortName: string;
  provider: string;
  providerId: string | null;
  servingProvider: string | null;
  servingProviderId: string | null;
  category: string | null;
  categoryLabel: string | null;
  contextWindow: number | null;
  maxOutputTokens: number | null;
  inputPerMillion: number | null;
  outputPerMillion: number | null;
  priceSource: string | null;
  freeTier: boolean;
  freeTierType: string | null;
  lifecycle: StackLifecycle;
  status: string | null;
  statusMessage: string | null;
  deprecatedAt: string | null;
  retiredAt: string | null;
  successorId: string | null;
  successorLabel: string | null;
  lastVerified: string | null;
  officialDocUrl: string | null;
  upstreamModelId: string | null;
  bestFor: string[];
  tags: string[];
}

export interface StackMember {
  id: string;
  inputTokens: number;
  outputTokens: number;
}

export interface StackInput {
  id?: string | null;
  name?: string | null;
  isPublic?: boolean;
  models?: Array<string | (Partial<StackMember> & { id?: string; modelId?: string })>;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface NormalizedStack {
  id: string | null;
  name: string;
  isPublic: boolean;
  models: StackMember[];
  createdAt: string | null;
  updatedAt: string | null;
}

export interface StackAlternative {
  id: string;
  name: string;
  provider: string;
  providerId: string | null;
  inputPerMillion: number | null;
  outputPerMillion: number | null;
  contextWindow: number | null;
  freeTier: boolean;
  reason: string;
}

export interface StackModelReport {
  position: number;
  id: string;
  requestedId: string;
  found: boolean;
  name: string;
  shortName: string;
  provider: string;
  providerId: string | null;
  category: string | null;
  lifecycle: StackLifecycle;
  status: ProviderStatus | string;
  risk: StackRisk;
  riskLabel: string;
  statusLabel: string;
  inputTokens: number;
  outputTokens: number;
  inputPerMillion: number | null;
  outputPerMillion: number | null;
  priceSource: string | null;
  freeTier: boolean;
  contextWindow: number | null;
  monthlyCost: number | null;
  deprecation: {
    date: string | null;
    replacement: string | null;
    replacementId: string | null;
    kind: 'deprecated' | 'retired';
    message: string | null;
  } | null;
  statusMessage: string | null;
  alternatives: StackAlternative[];
  officialDocUrl: string | null;
}

export interface StackReport {
  version: number;
  generatedAt: string;
  stack: {
    id: string | null;
    name: string;
    isPublic: boolean;
    models: StackMember[];
  };
  summary: {
    models: number;
    healthy: number;
    atRisk: number;
    down: number;
    retired: number;
    deprecated: number;
    degraded: number;
    unverified: number;
    unknown: number;
    unresolved: number;
    statusUnknown: number;
    monthlyCost: number | null;
    priced: number;
    unpriced: number;
    withoutUsage: number;
    worstRisk: StackRisk;
  };
  models: StackModelReport[];
  orderedModels: StackModelReport[];
  fallbacks: Array<{
    from: string;
    fromName: string;
    risk: StackRisk;
    alternatives: StackAlternative[];
    recommended: StackAlternative | null;
  }>;
  warnings: string[];
}

export interface CatalogueIndex {
  entries: CatalogueEntry[];
  get(value: string): CatalogueEntry | null;
  getById(value: string): CatalogueEntry | null;
  search(query: string, options?: { limit?: number; includeRetired?: boolean }): CatalogueEntry[];
}

export const STACK_REPORT_VERSION: number;
export const STACK_LIMITS: { free: { stacks: number; models: number }; pro: { stacks: number; models: number } };
export const TOKENS_PER_PRICE_UNIT: number;
export const RISK_ORDER: StackRisk[];

export function normalizeCatalogueEntry(entry: object): CatalogueEntry | null;
export function createCatalogueIndex(entries: ReadonlyArray<object>): CatalogueIndex;
export function providerStatus(
  statusByProvider: Record<string, string | { status?: string; worstStatus?: string; day?: string }> | Map<string, string | { status?: string; worstStatus?: string; day?: string }>,
  providerId: string | null
): ProviderStatus | string;
export function riskOf(entry: CatalogueEntry | null, status: string): StackRisk;
export function riskLabel(risk: StackRisk): string;
export function lifecycleLabel(lifecycle: string): string;
export function statusLabel(status: string): string;
export function normalizeStackModel(value: string | Record<string, unknown>): StackMember | null;
export function normalizeStack(stack: StackInput | Record<string, unknown>): NormalizedStack;
export function estimateMonthlyCost(
  entry: CatalogueEntry | null,
  usage?: { inputTokens?: number | string; outputTokens?: number | string }
): number | null;
export function priceLabel(entry: Pick<CatalogueEntry, 'inputPerMillion' | 'outputPerMillion'> | null): string;
export function moneyLabel(value: number | null | undefined): string;
export function buildStackReport(options: {
  stack: StackInput | object;
  catalogue: ReadonlyArray<object>;
  statusByProvider?: Record<string, string | { status?: string; worstStatus?: string; day?: string }> | Map<string, string | { status?: string; worstStatus?: string; day?: string }>;
  now?: number | Date;
}): StackReport;
export function reportHeadline(report: StackReport | null): string;
export function renderStackReportText(report: StackReport | null): string;
export function renderStackReportMarkdown(report: StackReport | null): string;
export function renderStackBadge(report: StackReport | null, options?: { label?: string }): string;
export function buildFallbackPlan(report: StackReport | null): {
  version: number;
  generatedAt: string;
  stack: string;
  models: Array<{
    id: string;
    risk: StackRisk;
    replacement: string | null;
    replacementName: string | null;
    reason: string | null;
  }>;
  fallbacks: StackReport['fallbacks'];
};
