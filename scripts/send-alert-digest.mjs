/**
 * Send alert digests to subscribers.
 *
 *   node scripts/send-alert-digest.mjs [--dry-run]
 *
 * ## What a digest is
 *
 * One email per subscriber, summarising everything that has happened since the last one.
 * Not one email per change: a subscriber who follows six models and sees three of them
 * change price in a week should get one email with three lines in it, not three emails.
 *
 * ## The two things it reports
 *
 * **Catalogue changes.** A model was added, its price moved, it was deprecated. The source
 * is the catalogue changelog, and each entry has a timestamp, so the last digest's time is
 * enough to know what is new.
 *
 * **Provider status changes.** A provider's API host changed state. The source is the
 * recorded status history, where an event is a **day** rather than a timestamp — so the
 * digest remembers the last day it reported, and only reports days since then.
 *
 * ## Who gets what
 *
 * A model-level subscription fires for that model. A global subscription (model_id IS NULL)
 * fires for everything. A provider status change is sent to a subscriber when it concerns a
 * provider that serves a model they follow — because "the provider I use is down" is the
 * thing they asked to hear about, and they asked by following one of its models.
 *
 * ## Why only finished days
 *
 * A day in the status history is replaced as the day is measured, so today's row is still
 * changing. A digest that reported it would report something different an hour later. The
 * digest therefore reports days that are over, and says which day it is talking about.
 */
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { register } from 'node:module';

register('./lib/ts-resolve.mjs', import.meta.url);

import { resolveSiteOrigin } from '../shared/site.mjs';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const src = (file) => pathToFileURL(join(ROOT, 'src', file)).href;

const { CATALOGUE_CHANGELOG } = await import(src('data/catalogueChangelog.ts'));
const { modelPagePath } = await import(src('services/pageSlugs.ts'));
const { MODELS_DATA } = await import(src('data/modelsData.ts'));

// Same override as the prerenderer. The domain is parked, but a link in an email must not
// disagree with the canonical page the site itself publishes.
const SITE_ORIGIN = resolveSiteOrigin();

// Re-use the same cloud bootstrap pattern so the script talks to the same database.
const { createCloudServices } = await import(
  pathToFileURL(join(ROOT, 'server', 'cloud', 'index.mjs')).href
);
const { stateChanges } = await import(pathToFileURL(join(ROOT, 'server', 'statusFeed.mjs')).href);
const { digestBody, relevantEntries, relevantOutages, subjectFor } = await import(
  pathToFileURL(join(ROOT, 'server', 'alertDigest.mjs')).href
);

const DRY_RUN = process.argv.includes('--dry-run');

const cloud = await createCloudServices({ rootDir: ROOT, env: process.env });
const { store, mailer } = cloud;

const lastSent = store.lastDigestSentAt();
const lastSentDate = lastSent ? new Date(lastSent) : new Date(0);


// ── The status half ───────────────────────────────────────────────────────────

const models = Array.isArray(MODELS_DATA) ? MODELS_DATA : (MODELS_DATA.models ?? []);
const providerByModel = new Map(
  models.filter((model) => model?.id && model?.providerId).map((model) => [model.id, model.providerId])
);

const lastStatusDay = store.lastStatusDigestDay();
const today = new Date().toISOString().slice(0, 10);

/**
 * The provider status changes since the last digest.
 *
 * Only days that are over: today's row is still being replaced by the six-hourly probe, so
 * a digest that reported it would report something different later the same morning.
 */
function statusChanges() {
  if (!cloud.snapshots || !cloud.statusIndex) return [];
  const history = cloud.snapshots.history({ days: 30 });
  return stateChanges(history, cloud.statusIndex, { sinceDay: lastStatusDay, limit: 200 }).filter(
    (change) => change.day < today
  );
}

const OUTAGES = statusChanges();


// ── The email ─────────────────────────────────────────────────────────────────


// Build a map: user_id → subscription rows
const allSubs = store.db
  .prepare(
    'SELECT user_id, model_id, created_at FROM alert_subscriptions'
  )
  .all();

const subsByUser = new Map();
for (const row of allSubs) {
  const list = subsByUser.get(row.user_id) ?? [];
  list.push(row);
  subsByUser.set(row.user_id, list);
}

// Resolve user emails
const userEmails = new Map();
for (const userId of subsByUser.keys()) {
  const user = store.db.prepare('SELECT email FROM users WHERE id = ?').get(userId);
  if (user?.email) userEmails.set(userId, user.email);
}

let sentCount = 0;
let recipientCount = 0;
let totalEntries = 0;
let totalOutages = 0;
let newestStatusDay = null;

for (const [userId, subscriptions] of subsByUser) {
  const entries = relevantEntries(CATALOGUE_CHANGELOG.entries, {
    lastSentDate,
    subscriptions
  });
  const outages = relevantOutages(OUTAGES, subscriptions, providerByModel);
  if (entries.length === 0 && outages.length === 0) continue;

  const email = userEmails.get(userId);
  if (!email) continue;

  totalEntries += entries.length;
  totalOutages += outages.length;
  recipientCount++;

  for (const outage of outages) {
    if (!newestStatusDay || outage.day > newestStatusDay) newestStatusDay = outage.day;
  }

  const unsubscribeUrl = `${SITE_ORIGIN}/app?tab=catalog`; // Placeholder until UI supports per-token unsubscribe
  const { text, html } = digestBody({
    entries,
    outages,
    siteOrigin: SITE_ORIGIN,
    unsubscribeUrl,
    modelPath: modelPagePath
  });

  if (DRY_RUN) {
    console.log(
      `[dry-run] would send to ${email} — ${entries.length} catalogue changes, ${outages.length} status changes`
    );
    continue;
  }

  try {
    await mailer.sendMail({
      to: email,
      subject: subjectFor(entries, outages),
      text,
      html
    });
    sentCount++;
    console.log(
      `[digest] sent to ${email} — ${entries.length} catalogue changes, ${outages.length} status changes`
    );
  } catch (err) {
    console.error(`[digest] failed for ${email}:`, err?.message ?? err);
  }
}

if (!DRY_RUN && sentCount > 0) {
  store.recordDigest({
    recipientCount: sentCount,
    entryCount: totalEntries,
    statusDay: newestStatusDay,
    outageCount: totalOutages
  });
}

console.log(
  `[digest] ${DRY_RUN ? 'dry-run' : 'done'} — ${sentCount} sent, ${recipientCount} recipients, ` +
    `${totalEntries} catalogue changes, ${totalOutages} status changes` +
    `${newestStatusDay ? `, status through ${newestStatusDay}` : ''}`
);

cloud.close();
