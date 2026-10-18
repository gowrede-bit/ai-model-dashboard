/**
 * A sliding-window counter, in memory.
 *
 * The same shape the account service uses, kept separate so the assistant's limits are its own
 * and can be tuned without touching sign-in. In memory because the thing it defends against is a
 * burst: the durable cap (the assistant's daily question limit) lives in SQLite, because that one
 * must survive a restart to mean anything.
 */
export function createRateLimiter({ limit, windowMs, now = () => Date.now() }) {
  const hits = new Map();

  return {
    check(key) {
      const at = now();
      const recent = (hits.get(key) ?? []).filter((t) => at - t < windowMs);
      if (recent.length >= limit) {
        hits.set(key, recent);
        return false;
      }
      recent.push(at);
      hits.set(key, recent);
      return true;
    },
    reset() {
      hits.clear();
    }
  };
}
