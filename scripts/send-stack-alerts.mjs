/**
 * Send stack alerts to Slack, Discord and generic webhooks.
 *
 *   node scripts/send-stack-alerts.mjs [--dry-run] [--user <id>]
 *
 * ## What counts as an alert
 *
 * A model in a saved stack is down, retired, deprecated, degraded or has no recorded status. The
 * message names the model, the state, and the first published alternative. It does not send a
 * digest of everything: a channel that pings about a healthy stack every morning gets muted.
 *
 * ## Why a signature
 *
 * Each channel remembers the signature of the last alert it received for a stack. The signature is
 * the sorted set of risky model ids and states, so a retired model alerts once rather than daily,
 * and a provider outage alerts when it starts and again when it happens after a recovery. The
 * state is in the signature; the day is not.
 */
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { resolveSiteOrigin } from '../shared/site.mjs';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const DRY_RUN = process.argv.includes('--dry-run');
const USER_ARG = process.argv.indexOf('--user');
const ONLY_USER = USER_ARG !== -1 ? process.argv[USER_ARG + 1] : null;

const { createCloudServices } = await import(pathToFileURL(join(ROOT, 'server', 'cloud', 'index.mjs')).href);
const { loadCatalogueDigest } = await import(pathToFileURL(join(ROOT, 'server', 'catalogue.mjs')).href);
const { buildStackReport, reportHeadline } = await import(
  pathToFileURL(join(ROOT, 'shared', 'stack.mjs')).href
);
const { deliverToChannel } = await import(
  pathToFileURL(join(ROOT, 'server', 'cloud', 'channels.mjs')).href
);

const ALERT_RISKS = new Set(['down', 'retired', 'deprecated', 'degraded']);

function signatureOf(risky) {
  const parts = risky
    .map((model) => `${model.id}:${model.risk}`)
    .sort()
    .join('|');
  return createHash('sha256').update(parts).digest('hex');
}

function messageFor({ stack, report, origin }) {
  const risky = report.orderedModels.filter((model) => ALERT_RISKS.has(model.risk));
  const lines = [
    `*${stack.name}* — ${reportHeadline(report)}`,
    '',
    ...risky.slice(0, 20).map((model) => {
      const date = model.deprecation?.date ? ` (${model.deprecation.date})` : '';
      const replacement = model.alternatives[0];
      return `• *${model.name}* — ${model.riskLabel}${date}${
        replacement ? ` → ${replacement.name}, ${replacement.reason}` : ' → no published alternative'
      }`;
    })
  ];
  if (risky.length > 20) lines.push(`…and ${risky.length - 20} more.`);
  lines.push('');
  lines.push(
    stack.isPublic && stack.publicSlug
      ? `${origin}/s/${stack.publicSlug}`
      : `${origin}/app?tab=stack`
  );
  lines.push('Measured or explicitly unknown — never estimated.');
  return { text: lines.join('\n').slice(0, 3800), stack: stack.name, url: `${origin}/app?tab=stack` };
}

const cloud = await createCloudServices({ rootDir: ROOT, env: process.env });
const digest = await loadCatalogueDigest(ROOT);
if (!digest) {
  console.error('[stack-alerts] catalogue digest missing — run `npm run build:assistant-index`.');
  process.exitCode = 1;
  cloud.close();
  process.exit();
}

const origin = resolveSiteOrigin();
const latest = cloud.snapshots?.latest?.() ?? new Map();
const statusByProvider = {};
for (const [providerId, row] of latest) statusByProvider[providerId] = row.status;

let sent = 0;
let skipped = 0;
let failed = 0;

for (const userId of cloud.channels.usersWithChannels()) {
  if (ONLY_USER && userId !== ONLY_USER) continue;
  const channels = cloud.channels.channelsForUser(userId);
  if (channels.length === 0) continue;

  for (const stack of cloud.stacks.listStacks(userId)) {
    if (stack.models.length === 0) continue;
    const report = buildStackReport({
      stack,
      catalogue: digest.entries,
      statusByProvider,
      now: Date.now()
    });
    const risky = report.orderedModels.filter((model) => ALERT_RISKS.has(model.risk));
    if (risky.length === 0) continue;
    const signature = signatureOf(risky);
    const message = messageFor({ stack, report, origin });

    for (const channel of channels) {
      const last = cloud.channels.lastNotification(stack.id, channel.id);
      if (last?.signature === signature) {
        skipped += 1;
        continue;
      }
      if (DRY_RUN) {
        console.log(`[dry-run] would notify ${channel.kind} ${channel.label} about ${stack.name}`);
        continue;
      }
      const result = await deliverToChannel({ kind: channel.kind, url: channel.url, message });
      cloud.channels.markDelivery(channel.id, result);
      if (result.ok) {
        cloud.channels.recordNotification({ stackId: stack.id, channelId: channel.id, signature });
        sent += 1;
      } else {
        failed += 1;
        console.error(`[stack-alerts] ${channel.kind} ${channel.label}: ${result.error}`);
      }
    }
  }
}

console.log(
  `[stack-alerts] ${DRY_RUN ? 'dry run' : 'done'} — ${sent} sent, ${skipped} unchanged, ${failed} failed`
);
cloud.close();