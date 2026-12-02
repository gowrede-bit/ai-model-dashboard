/**
 * The status feed.
 *
 * ## What it publishes
 *
 * One item per **state change**, not per reading. A provider that has answered every day for
 * a month produces no items — because nothing happened — and the day it stops answering
 * produces one. A feed that published every six-hourly reading would be a feed nobody could
 * read, and a subscriber would learn to ignore it exactly when it mattered.
 *
 * ## What it does not publish
 *
 * It does not publish a claim about a provider's status in general. Every item is a fact
 * about one measurement: on this day, from this machine, the gateway answered like this.
 * The channel description says so, and the item description repeats the vantage point,
 * because a reader who forwards an item to a colleague should not be forwarding a claim the
 * site never made.
 *
 * ## The empty feed
 *
 * On the first day there are no transitions, and an empty feed is indistinguishable from a
 * broken one. So a single notice item is published while that is true, saying recording
 * started on a stated date and that nothing has moved yet. It is labelled as a notice, not
 * as a provider event, and it is the only item in the feed that is not a measurement.
 */

/** How many transitions the feed carries. Enough for a month of a busy service. */
export const FEED_LIMIT = 50;

const STATE_LABEL = {
  operational: 'Operational',
  degraded: 'Degraded',
  down: 'Down',
  unknown: 'No answer'
};

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** An RFC 822 date, which is what RSS 2.0 requires. */
function rssDate(isoDay) {
  return new Date(`${isoDay}T00:00:00Z`).toUTCString();
}

/**
 * The state changes in the recorded history.
 *
 * A transition is a recorded day whose state differs from the previous recorded day. Two
 * adjacent days with a gap between them are still adjacent for this purpose: a provider that
 * was operational on Monday and down on Thursday changed state, whether or not anybody looked
 * on Tuesday.
 *
 * @param {Map<string, Array<{day: string, status: string, latencyMs: number|null, detail: string|null}>>} history
 * @param {{ providers?: Array<{id: string, name: string}>, runtimes?: Array<{id: string, name: string}> }} index
 * @param {{ sinceDay?: string|null, limit?: number }} [options] `sinceDay` keeps only the days
 *   after it, which is how a digest asks for "what has happened since I last wrote".
 */
/** The worst state recorded during a day, falling back to its last reading. */
function stateOf(day) {
  return day.worstStatus ?? day.status;
}

export function stateChanges(history, index, { sinceDay = null, limit = FEED_LIMIT } = {}) {
  const names = new Map();
  for (const entry of [...(index.providers ?? []), ...(index.runtimes ?? [])]) {
    names.set(entry.id, entry.name);
  }

  const items = [];
  for (const [id, days] of history) {
    for (let i = 1; i < days.length; i += 1) {
      const previous = days[i - 1];
      const current = days[i];
      const from = stateOf(previous);
      const to = stateOf(current);
      if (from === to) continue;
      /**
       * `unknown` is not a state a provider is in. It is the absence of a reading — the
       * gateway did not answer, and the recorder could not tell whose fault that was. A
       * move from it or into it is not a change in the provider, so it is not an item: the
       * feed would otherwise publish "no answer → operational" as news every time a machine
       * woke up.
       */
      if (from === 'unknown' || to === 'unknown') continue;
      items.push({
        id,
        name: names.get(id) ?? id,
        day: current.day,
        from,
        to,
        latencyMs: current.worstLatencyMs ?? current.latencyMs,
        detail: current.worstDetail ?? current.detail
      });
    }
  }

  return items
    .filter((item) => !sinceDay || item.day > sinceDay)
    .sort((a, b) => b.day.localeCompare(a.day))
    .slice(0, limit);
}

/**
 * What happened, in one sentence, with the vantage point attached.
 *
 * The sentence is about the **worst** reading of the day, because that is the reading the
 * transition is about. Saying "went down" and then "answered in 80 ms" would be two
 * different moments of the same day put in one sentence.
 */
function describe(change) {
  const from = STATE_LABEL[change.from] ?? change.from;
  const to = STATE_LABEL[change.to] ?? change.to;
  const measured =
    change.to === 'down'
      ? 'The API host answered with a server error.'
      : change.to === 'degraded'
        ? typeof change.latencyMs === 'number'
          ? `The API host answered with a degraded response in ${change.latencyMs} ms.`
          : 'The API host answered with a degraded response.'
        : typeof change.latencyMs === 'number'
          ? `The API host answered normally in ${change.latencyMs} ms.`
          : 'The API host answered normally.';
  return (
    `${change.name} went from ${from} to ${to} on ${change.day}. ` +
    `${measured} This was measured from the server this site runs on, one host at a time — ` +
    `it is one machine's view, not the provider's own status page.`
  );
}

/**
 * Render the feed.
 *
 * @param {object} options
 * @param {ReturnType<import('./cloud/statusSnapshots.mjs').createSnapshotStore>} options.snapshots
 * @param {{ providers: Array<object>, runtimes: Array<object> }} options.index
 * @param {string} options.origin
 */
export function renderStatusFeed({ snapshots, index, origin }) {
  const base = origin.replace(/\/+$/, '');
  const changes = stateChanges(snapshots.history({ days: 90 }), index);
  const since = snapshots.recordingSince();
  const now = new Date().toUTCString();

  const items = changes
    .map(
      (change) => `
    <item>
      <title>${esc(change.name)}: ${esc(STATE_LABEL[change.from] ?? change.from)} → ${esc(
        STATE_LABEL[change.to] ?? change.to
      )}</title>
      <link>${esc(base)}/status</link>
      <guid isPermaLink="false">status:${esc(change.id)}:${esc(change.day)}:${esc(change.to)}</guid>
      <pubDate>${rssDate(change.day)}</pubDate>
      <description>${esc(describe(change))}</description>
    </item>`
    )
    .join('');

  // A feed with no items looks broken. Say why it is empty instead of leaving a reader to
  // guess — and label it as a notice, so nobody mistakes it for a provider event.
  const notice =
    changes.length > 0
      ? ''
      : `
    <item>
      <title>Recording started — no state changes yet</title>
      <link>${esc(base)}/status</link>
      <guid isPermaLink="false">status:notice:${esc(since ?? 'not-started')}</guid>
      <pubDate>${rssDate(since ?? new Date().toISOString().slice(0, 10))}</pubDate>
      <description>${esc(
        since
          ? `This feed publishes an item when a provider's measured state changes. Recording began on ${since} and nothing has changed since. The history is not backfilled: there is no reading before that date, so none is shown.`
          : 'This feed publishes an item when a provider’s measured state changes. Nothing has been recorded yet — the first reading is taken a few seconds after the server starts.'
      )}</description>
    </item>`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>AI Model Pulse — provider status changes</title>
    <link>${esc(base)}/status</link>
    <atom:link href="${esc(base)}/status/rss.xml" rel="self" type="application/rss+xml" />
    <description>An item is published when a model provider's measured state changes. Every reading is taken from the machine this site runs on, one host at a time, every six hours. A day with no reading is not a day a provider was down.</description>
    <language>en</language>
    <lastBuildDate>${now}</lastBuildDate>
    <generator>AI Model Pulse</generator>${items}${notice}
  </channel>
</rss>
`;
}
