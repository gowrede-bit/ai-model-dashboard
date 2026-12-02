/**
 * What goes into an alert digest.
 *
 * ## Why this is a module and not part of the script
 *
 * `scripts/send-alert-digest.mjs` does the I/O: it opens the database, loads the
 * changelog, sends mail, and records what it sent. The part that decides **who gets
 * what** is the part that can be wrong quietly — a subscriber gets an email about a model
 * they do not follow, or misses the outage of the provider they do. That part is here, with
 * no database and no network, so it can be tested directly.
 */

/** How a state is written in an email. */
export const STATE_LABEL = {
  operational: 'Operational',
  degraded: 'Degraded',
  down: 'Down',
  unknown: 'No answer'
};

/**
 * The catalogue entries a subscriber cares about.
 *
 * A model-level subscription fires for that model. A global subscription — one with no
 * model — fires for everything.
 *
 * ## Two windows, not one
 *
 * An entry is included only if it happened **after the last digest** *and* **after the
 * subscription that covers it**. The second window is the one that is easy to forget: a
 * person who subscribes today must not open their first email to find out about every
 * price change since last month. They asked to hear about what happens from now on.
 *
 * @param {Array<{at: string, modelId: string, name: string, kind: string}>} entries
 * @param {{lastSentDate: Date, subscriptions: Array<{model_id: string|null, created_at?: string}>}} options
 */
export function relevantEntries(entries, { lastSentDate, subscriptions }) {
  const globalSubs = subscriptions.filter((s) => s.model_id === null);
  const modelSubs = new Map();
  for (const sub of subscriptions) {
    if (!sub.model_id) continue;
    const list = modelSubs.get(sub.model_id) ?? [];
    list.push(sub);
    modelSubs.set(sub.model_id, list);
  }

  return entries
    .filter((entry) => {
      const at = new Date(entry.at);
      if (at <= lastSentDate) return false;

      // The subscriptions that could cover this entry: a global one, or one for this model.
      const covering = [...globalSubs, ...(modelSubs.get(entry.modelId) ?? [])];
      if (covering.length === 0) return false;

      // At least one of them already existed when the entry happened. A subscription with
      // no timestamp is treated as having always existed — old rows, and a caller that
      // does not track it, should not silently lose an entry.
      return covering.some((sub) => {
        if (!sub.created_at) return true;
        return new Date(sub.created_at) <= at;
      });
    })
    .sort((a, b) => new Date(a.at) - new Date(b.at));
}

/**
 * The provider outages a subscriber cares about.
 *
 * An outage is sent to a subscriber when it concerns a provider that serves a model they
 * follow. "The provider I use is down" is what they asked to hear about, and they asked by
 * following one of its models. A global subscriber gets every outage.
 *
 * @param {Array<{id: string, name: string, day: string, from: string, to: string}>} outages
 * @param {Array<{model_id: string|null}>} subscriptions
 * @param {Map<string, string>} providerByModel Model id → provider id.
 */
export function relevantOutages(outages, subscriptions, providerByModel) {
  const global = subscriptions.some((s) => s.model_id === null);
  const providers = new Set(
    subscriptions
      .map((s) => s.model_id)
      .filter(Boolean)
      .map((modelId) => providerByModel.get(modelId))
      .filter(Boolean)
  );
  return outages.filter((outage) => global || providers.has(outage.id));
}

/** The subject line, which says what is in the email. */
export function subjectFor(entries, outages) {
  if (entries.length > 0 && outages.length > 0) {
    return `AI Model Pulse — ${entries.length} catalogue change${entries.length === 1 ? '' : 's'}, ${
      outages.length
    } provider status change${outages.length === 1 ? '' : 's'}`;
  }
  if (outages.length > 0) {
    return `AI Model Pulse — provider status change${outages.length === 1 ? '' : 's'}`;
  }
  return `AI Model Pulse — ${entries.length} catalogue change${entries.length === 1 ? '' : 's'}`;
}

/**
 * The email itself.
 *
 * Two sections, in the order a reader cares about them: what broke, then what changed.
 * The status section comes first because an outage is the thing worth acting on.
 *
 * @param {object} options
 * @param {Array<object>} options.entries
 * @param {Array<object>} options.outages
 * @param {string} options.siteOrigin
 * @param {string} options.unsubscribeUrl
 * @param {(modelId: string) => string} options.modelPath The path of a model's page.
 */
export function digestBody({ entries, outages, siteOrigin, unsubscribeUrl, modelPath }) {
  const outageLines = outages.map(
    (o) =>
      `• ${o.name} — ${STATE_LABEL[o.from] ?? o.from} → ${STATE_LABEL[o.to] ?? o.to} (${o.day})\n  ${siteOrigin}/status`
  );
  const entryLines = entries.map(
    (e) => `• ${e.name} — ${e.kind} (${e.at.slice(0, 10)})\n  ${siteOrigin}${modelPath(e.modelId)}`
  );

  const sections = [];
  if (outages.length > 0) {
    sections.push(
      `PROVIDER STATUS\n\n${outageLines.join('\n\n')}\n\nThe state was measured from the server this site runs on, one host at a time. It is one machine's view, not the provider's own status page.`
    );
  }
  if (entries.length > 0) {
    sections.push(`CATALOGUE\n\n${entryLines.join('\n\n')}`);
  }

  const text = `AI Model Pulse — Update

${sections.join('\n\n')}

You are receiving this because you subscribed to alerts at AI Model Pulse.
${unsubscribeUrl}
`;

  const outageHtml = outages
    .map(
      (o) => `<div style="margin-bottom:14px;padding-bottom:14px;border-bottom:1px solid #1d2432;">
        <strong style="color:#E8EBF2;">${o.name}</strong> — ${STATE_LABEL[o.from] ?? o.from} →
        ${STATE_LABEL[o.to] ?? o.to}<br/>
        <span style="color:#7d8798;font-size:12px;">${o.day}</span><br/>
        <a href="${siteOrigin}/status" style="color:#7FB2FF;font-size:13px;">View status</a>
      </div>`
    )
    .join('');

  const entryHtml = entries
    .map(
      (e) => `<div style="margin-bottom:14px;padding-bottom:14px;border-bottom:1px solid #1d2432;">
        <strong style="color:#E8EBF2;">${e.name}</strong> — ${e.kind}<br/>
        <span style="color:#7d8798;font-size:12px;">${e.at.slice(0, 10)}</span><br/>
        <a href="${siteOrigin}${modelPath(e.modelId)}" style="color:#7FB2FF;font-size:13px;">View model page</a>
      </div>`
    )
    .join('');

  const html = `<!doctype html>
<html><body style="margin:0;padding:0;background:#0B0F19;color:#E8EBF2;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0B0F19;padding:32px 16px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#11151F;border:1px solid rgba(255,255,255,0.08);border-radius:12px;">
        <tr><td style="padding:28px 28px 8px;font:600 13px/1.4 -apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#7BA8FF;">
          AI Model Pulse
        </td></tr>
        <tr><td style="padding:0 28px 16px;font:600 20px/1.35 -apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#E8EBF2;">
          Update
        </td></tr>
        ${
          outages.length > 0
            ? `<tr><td style="padding:0 28px 12px;font:400 14px/1.6 -apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#9BA3B4;">
          <div style="font:600 11px/1.4 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.12em;text-transform:uppercase;color:#7d8798;margin-bottom:12px;">Provider status</div>
          ${outageHtml}
        </td></tr>`
            : ''
        }
        ${
          entries.length > 0
            ? `<tr><td style="padding:0 28px 12px;font:400 14px/1.6 -apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#9BA3B4;">
          <div style="font:600 11px/1.4 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.12em;text-transform:uppercase;color:#7d8798;margin-bottom:12px;">Catalogue</div>
          ${entryHtml}
        </td></tr>`
            : ''
        }
        <tr><td style="padding:12px 28px 28px;font:400 12px/1.6 -apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#6B7385;">
          You are receiving this because you subscribed to alerts at AI Model Pulse.<br/>
          <a href="${unsubscribeUrl}" style="color:#7d8798;">Unsubscribe</a>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

  return { text, html };
}
