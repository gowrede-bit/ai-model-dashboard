/**
 * What the assistant learns from being used.
 *
 * Two tables in the same SQLite database the accounts live in — one row file, one backup story:
 *
 *   assistant_asks     every question the assistant answered, with the topic it was about,
 *                      the models it named, and the tools it used
 *   assistant_searches every catalogue search a visitor ran, debounced by the client
 *
 * ## What is stored, and what is shown
 *
 * The **database** holds the full question and the full answer, because it is the operator's own
 * machine and a log nobody can read is a log nobody can debug. The **API** hands out aggregates
 * only — topic counts, model counts, daily volumes — and never a question string, an answer, or
 * anything tied to a person. The IP is stored as a salted hash (rate limiting needs identity,
 * not an address), and even that hash is only ever used for counting.
 *
 * That split is the feature's privacy contract, and it is why there is no `recent` list here.
 */
import { createHash } from 'node:crypto';

/** Topic labels, most specific first — the first pattern that matches wins. */
const TOPIC_RULES = [
  { topic: 'status & incidents', pattern: /\b(down|outage|status|broken|incident|deprecat\w*|retir\w*|shut ?down|offline|degraded)\b/i },
  { topic: 'pricing & cost', pattern: /\b(pric\w+|cost|cheap\w*|expensive|\$|per ?million|budget|afford\w*)\b/i },
  { topic: 'free tier', pattern: /\b(free|no card|credit card|trial|credits?|freemium)\b/i },
  { topic: 'context window', pattern: /\b(context|window|long context|128k|200k|256k|1m|tokens? (limit|max))\b/i },
  { topic: 'speed & latency', pattern: /\b(fast\w*|slow|latency|ttft|throughput|speed|tokens?\s*\/\s*s|tokens?\s+per\s+second)\b/i },
  { topic: 'fallbacks', pattern: /\b(fallback|backup|alternative|failover|redundan\w+)\b/i },
  { topic: 'coding', pattern: /\b(cod\w+|program\w*|refactor\w*|debug\w*|ide|agentic)\b/i },
  { topic: 'reasoning & math', pattern: /\b(reason\w*|math|logic|think\w*|chain of thought)\b/i },
  { topic: 'vision & multimodal', pattern: /\b(vision|image|multimodal\w*|ocr|photo|screenshot)\b/i },
  { topic: 'comparison', pattern: /\b(compare|comparison|versus|vs\.?|better|difference|trade ?off)\b/i },
  { topic: 'model choice', pattern: /\b(which|recommend\w*|suggest\w*|choose|pick|should i use|best)\b/i }
];

/** Salted so the hash cannot be reversed against a dictionary of IP ranges. */
export function hashIp(ip, pepper) {
  return createHash('sha256').update(`${pepper}:${ip}`).digest('hex').slice(0, 32);
}

/**
 * Classify a question into one topic.
 *
 * Deterministic on purpose: a second LLM call to label the question would cost a round trip and
 * occasionally relabel the same question differently, which would make the trend line jitter for
 * no reason. A keyword match is checkable — the test asserts what each phrase maps to.
 */
export function classifyTopic(text) {
  const subject = String(text ?? '');
  for (const rule of TOPIC_RULES) {
    if (rule.pattern.test(subject)) return rule.topic;
  }
  return 'general';
}

/**
 * Which catalogue models a question and its answer name.
 *
 * Matched against catalogue ids and short names, longest first so `claude-opus-4-5` wins over a
 * shorter id that happens to be a substring. Only models the catalogue actually contains are
 * reported — a hallucinated id cannot enter the statistics.
 */
export function extractModelIds(text, digest) {
  if (!digest || !Array.isArray(digest.entries)) return [];
  const haystack = String(text ?? '').toLowerCase();
  if (haystack === '') return [];

  const hits = [];
  for (const entry of digest.entries) {
    const id = String(entry.id ?? '').toLowerCase();
    const short = String(entry.shortName ?? '').toLowerCase();
    // Both must be long enough to mean something: a 3-character id matches half the catalogue.
    const matched =
      (id.length >= 5 && haystack.includes(id)) || (short.length >= 6 && haystack.includes(short));
    if (matched) hits.push(entry.id);
  }

  // Deduplicate and keep it short — the stats card shows a handful, not fifty.
  return [...new Set(hits)].sort((a, b) => b.length - a.length).slice(0, 5);
}

/** Create the tables if this is a first run. Idempotent, so it is safe on every boot. */
export function ensureAssistantTables(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS assistant_asks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      at TEXT NOT NULL,
      day TEXT NOT NULL,
      question TEXT NOT NULL,
      answer TEXT NOT NULL,
      topic TEXT NOT NULL,
      models TEXT NOT NULL DEFAULT '[]',
      actions TEXT NOT NULL DEFAULT '[]',
      sources INTEGER NOT NULL DEFAULT 0,
      tools TEXT NOT NULL DEFAULT '[]',
      ip_hash TEXT NOT NULL,
      user_id TEXT
    );
    CREATE TABLE IF NOT EXISTS assistant_searches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      at TEXT NOT NULL,
      day TEXT NOT NULL,
      query TEXT NOT NULL,
      ip_hash TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS assistant_asks_day ON assistant_asks(day);
    CREATE INDEX IF NOT EXISTS assistant_searches_day ON assistant_searches(day);
    CREATE TABLE IF NOT EXISTS assistant_feedback (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      at TEXT NOT NULL,
      day TEXT NOT NULL,
      text TEXT NOT NULL,
      contact TEXT,
      ip_hash TEXT NOT NULL,
      user_id TEXT
    );
    CREATE INDEX IF NOT EXISTS assistant_feedback_day ON assistant_feedback(day);
  `);
}

/** Today, as the day key both tables group by (UTC). */
export function todayKey(now = new Date()) {
  return now.toISOString().slice(0, 10);
}

/** Record one answered question. Returns the row id. */
export function recordAsk({ db, question, answer, topic, models, actions, sources, tools, ipHash, userId }) {
  const at = new Date().toISOString();
  const result = db
    .prepare(
      `INSERT INTO assistant_asks
         (at, day, question, answer, topic, models, actions, sources, tools, ip_hash, user_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      at,
      todayKey(),
      String(question).slice(0, 2000),
      String(answer).slice(0, 4000),
      topic,
      JSON.stringify(models),
      JSON.stringify(actions),
      sources,
      JSON.stringify(tools),
      ipHash,
      userId ?? null
    );
  return result.lastInsertRowid;
}

/** Record one catalogue search. */
export function recordSearch({ db, query, ipHash }) {
  db.prepare(`INSERT INTO assistant_searches (at, day, query, ip_hash) VALUES (?, ?, ?, ?)`).run(
    new Date().toISOString(),
    todayKey(),
    String(query).slice(0, 500),
    ipHash
  );
}

/** Record one suggestion a visitor left. Clipped hard: this is a note, not a document. */
export function recordFeedback({ db, text, contact = null, ipHash, userId = null }) {
  const result = db
    .prepare(
      `INSERT INTO assistant_feedback (at, day, text, contact, ip_hash, user_id)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(
      new Date().toISOString(),
      todayKey(),
      String(text).slice(0, 2000),
      contact ? String(contact).slice(0, 200) : null,
      ipHash,
      userId
    );
  return result.lastInsertRowid;
}

/**
 * What the owner came for: topics, models, searches, questions and suggestions.
 *
 * This is the one read in the module that returns *question and suggestion text* rather than
 * counts. It is deliberately not reachable without proof of ownership — see `routes.mjs`, where
 * the caller must be a signed-in owner or the machine itself. The public `/stats` endpoint next to
 * it keeps to the counts-only contract.
 */
export function assistantInsights(db, { days = 14, limit = 20 } = {}) {
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const base = assistantStats(db, { days });

  const topSearches = db
    .prepare(
      `SELECT query, COUNT(*) AS count FROM assistant_searches
       WHERE day >= ? AND query NOT LIKE '@open:%'
       GROUP BY query ORDER BY count DESC, query LIMIT ?`
    )
    .all(since, limit);

  // `@open:<id>` rows are the client telling the server a suggestion was opened — not a search,
  // and the most direct signal there is that a recommendation landed.
  const opens = db
    .prepare(
      `SELECT substr(query, 7) AS modelId, COUNT(*) AS count FROM assistant_searches
       WHERE day >= ? AND query LIKE '@open:%'
       GROUP BY modelId ORDER BY count DESC, modelId LIMIT ?`
    )
    .all(since, limit);

  const recentSearches = db
    .prepare(
      `SELECT at, query FROM assistant_searches
       WHERE day >= ? AND query NOT LIKE '@open:%'
       ORDER BY id DESC LIMIT ?`
    )
    .all(since, limit);

  const recentQuestions = db
    .prepare(
      `SELECT at, question, topic, models, actions FROM assistant_asks
       WHERE day >= ? ORDER BY id DESC LIMIT ?`
    )
    .all(since, limit);

  const feedback = listFeedback(db, { limit });

  return {
    days,
    totals: base.totals,
    daily: base.daily,
    topTopics: base.topTopics,
    topModels: base.topModels,
    topSearches,
    opens,
    recentSearches,
    recentQuestions,
    feedback
  };
}

/** Newest suggestions first. Owner-only, like `assistantInsights`. */
export function listFeedback(db, { limit = 20 } = {}) {
  return db
    .prepare(`SELECT at, text, contact FROM assistant_feedback ORDER BY id DESC LIMIT ?`)
    .all(limit);
}

/** How many assistant calls today — the global daily cap reads this. */
export function countAsksToday(db) {
  const row = db.prepare(`SELECT COUNT(*) AS n FROM assistant_asks WHERE day = ?`).get(todayKey());
  return Number(row?.n ?? 0);
}

/**
 * Aggregates for the "what people are asking" card.
 *
 * Reads the last 14 days, counts by topic, model and day. No question or answer text leaves the
 * database through here — see the module comment.
 */
export function assistantStats(db, { days = 14 } = {}) {
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  const daily = db
    .prepare(
      `SELECT day,
              SUM(CASE WHEN src = 'ask' THEN 1 ELSE 0 END) AS asks,
              SUM(CASE WHEN src = 'search' THEN 1 ELSE 0 END) AS searches
       FROM (
         SELECT day, 'ask' AS src FROM assistant_asks WHERE day >= ?
         UNION ALL
         SELECT day, 'search' AS src FROM assistant_searches WHERE day >= ?
       )
       GROUP BY day ORDER BY day`
    )
    .all(since, since);

  const topics = db
    .prepare(
      `SELECT topic, COUNT(*) AS count FROM assistant_asks
       WHERE day >= ? GROUP BY topic ORDER BY count DESC LIMIT 8`
    )
    .all(since);

  const models = db
    .prepare(
      `SELECT models FROM assistant_asks WHERE day >= ? AND models != '[]'`
    )
    .all(since);

  // Models are a JSON array per row; counting them in SQL is a string-matching trick that lies
  // about overlapping ids, so the tally happens here where the array is real.
  const modelCounts = new Map();
  for (const row of models) {
    try {
      for (const id of JSON.parse(row.models)) {
        modelCounts.set(id, (modelCounts.get(id) ?? 0) + 1);
      }
    } catch {
      // A corrupt row is skipped, not fatal.
    }
  }

  const totals = db
    .prepare(
      `SELECT
         (SELECT COUNT(*) FROM assistant_asks) AS asks,
         (SELECT COUNT(*) FROM assistant_searches) AS searches`
    )
    .get();

  return {
    totals: { asks: Number(totals?.asks ?? 0), searches: Number(totals?.searches ?? 0) },
    daily: daily.map((row) => ({
      day: row.day,
      asks: Number(row.asks ?? 0),
      searches: Number(row.searches ?? 0)
    })),
    topTopics: topics.map((row) => ({ topic: row.topic, count: Number(row.count ?? 0) })),
    topModels: [...modelCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([modelId, count]) => ({ modelId, count }))
  };
}
