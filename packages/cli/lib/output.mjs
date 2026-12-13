/**
 * CLI presentation: the shared report plus the things only a repository scan knows.
 *
 * The report itself is rendered by `stack.mjs`, because the browser panel, the public stack page
 * and the terminal must agree about every number and every unknown. What is added here is the
 * file-and-line evidence, which no other surface has.
 */
import {
  buildFallbackPlan,
  buildStackReport,
  reportHeadline,
  renderStackBadge,
  renderStackReportMarkdown,
  renderStackReportText
} from './stack.mjs';

/** A short block naming where each detected model came from. */
export function renderSources(scanResult) {
  const lines = [];
  for (const [id, locations] of Object.entries(scanResult.locations ?? {})) {
    const shown = locations.slice(0, 3).map((location) => `${location.file}:${location.line}`);
    const more = locations.length > shown.length ? ` (+${locations.length - shown.length} more)` : '';
    lines.push(`  ${id} — ${shown.join(', ')}${more}`);
  }
  return lines;
}

/**
 * The full terminal view of a scan.
 *
 * Order matters: the verdict, then the table, then the evidence. A reader who pipes this into a CI
 * log reads the top line first, and the top line is the thing that decides whether the build is
 * allowed to continue.
 */
export function renderScanText(report, scanResult) {
  const lines = [renderStackReportText(report), ''];
  lines.push(
    `Scanned ${scanResult.filesScanned} file${scanResult.filesScanned === 1 ? '' : 's'} in ${scanResult.root}.` +
      (scanResult.truncated ? ' The scan hit its file cap; results may be partial.' : '')
  );
  if (scanResult.declaredBy) {
    lines.push(`Models taken from ${scanResult.declaredBy}.`);
    return lines.join('\n');
  }
  const sources = renderSources(scanResult);
  if (sources.length > 0) {
    lines.push('');
    lines.push('WHERE THEY WERE FOUND');
    lines.push(...sources);
  } else {
    lines.push('No catalogue model id was found in the scanned files.');
  }
  return lines.join('\n');
}

export function renderScanMarkdown(report, scanResult) {
  const sources = renderSources(scanResult);
  const evidence =
    sources.length > 0
      ? `\n<details>\n<summary>Where these were found</summary>\n\n\`\`\`\n${sources.join('\n')}\n\`\`\`\n\n</details>\n`
      : '\n_No catalogue model id was found in the scanned files._\n';
  return `${renderStackReportMarkdown(report)}${evidence}`;
}

/** Build the report the CLI prints, from a scan and (optionally) live provider statuses. */
export function reportFromScan(scanResult, { catalogue, statusByProvider = {}, now = Date.now(), name } = {}) {
  return buildStackReport({
    stack: { name: name ?? scanResult.name, models: scanResult.models },
    catalogue,
    statusByProvider,
    now
  });
}

/**
 * Exit code for a CI run.
 *
 * `--fail-on` names the worst state that is still allowed. `none` never fails, `any` fails on any
 * state that is not healthy, and a named risk fails when that risk or a worse one is present. The
 * order is the same one the report sorts by, so the flag is readable next to the table.
 */
export const FAIL_LEVELS = ['none', 'down', 'retired', 'deprecated', 'degraded', 'unverified', 'unknown', 'any'];

const SEVERITY = ['down', 'retired', 'deprecated', 'degraded', 'unverified', 'unknown', 'healthy'];

export function shouldFail(report, failOn = 'none') {
  if (!failOn || failOn === 'none') return false;
  const risks = report.orderedModels.map((model) => model.risk);
  if (failOn === 'any') return risks.some((risk) => risk !== 'healthy');
  const threshold = FAIL_LEVELS.indexOf(failOn);
  if (threshold <= 0) return false;
  return risks.some((risk) => {
    const severity = SEVERITY.indexOf(risk);
    return severity !== -1 && severity < threshold;
  });
}

export { buildFallbackPlan, buildStackReport, reportHeadline, renderStackBadge, renderStackReportMarkdown, renderStackReportText };
