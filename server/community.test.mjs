import { DatabaseSync } from 'node:sqlite';
import assert from 'node:assert/strict';
import { describe, it } from 'vitest';

import { aggregate, createCommunityStore, MIN_SAMPLES } from './community.mjs';

describe('community measurements', () => {
  it('records no identity fields and aggregates only above the threshold', () => {
    const db = new DatabaseSync(':memory:');
    const store = createCommunityStore(db);
    for (let i = 0; i < MIN_SAMPLES - 1; i += 1) {
      store.record({ modelId: 'alpha-one', providerId: 'alpha', ttftMs: 100 + i, tokensPerSec: 40 + i, latencyMs: 900, region: 'Asia/Kolkata' });
    }
    const below = aggregate(store.samples('alpha-one'));
    assert.equal(below.sufficient, false);
    assert.equal(below.sampleCount, MIN_SAMPLES - 1);
    assert.equal(below.ttft, undefined);

    store.record({ modelId: 'alpha-one', providerId: 'alpha', ttftMs: 500, tokensPerSec: 10, latencyMs: 900, region: 'Asia/Kolkata' });
    const above = aggregate(store.samples('alpha-one'));
    assert.equal(above.sufficient, true);
    assert.equal(above.sampleCount, MIN_SAMPLES);
    assert.ok(above.ttft.p50 !== null);
    assert.ok(above.ttft.p95 !== null);

    const columns = db
      .prepare('PRAGMA table_info(community_samples)')
      .all()
      .map((column) => column.name);
    for (const forbidden of ['user_id', 'ip', 'email', 'prompt', 'api_key']) {
      assert.ok(!columns.includes(forbidden), `community_samples must not store ${forbidden}`);
    }
  });
});