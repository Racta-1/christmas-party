import { test } from "node:test";
import assert from "node:assert/strict";
import { makeDraw } from "./draw.ts";

test("nobody draws themselves and everyone is drawn exactly once", () => {
  for (let n = 2; n <= 30; n++) {
    const ids = Array.from({ length: n }, (_, i) => `g${i}`);
    for (let run = 0; run < 50; run++) {
      const pairs = makeDraw(ids);
      assert.deepEqual(Object.keys(pairs).sort(), [...ids].sort());
      for (const [giver, receiver] of Object.entries(pairs)) {
        assert.notEqual(giver, receiver);
      }
      assert.deepEqual(Object.values(pairs).sort(), [...ids].sort());
    }
  }
});

test("fewer than two people means no draw", () => {
  assert.deepEqual(makeDraw([]), {});
  assert.deepEqual(makeDraw(["solo"]), {});
});

import { redisSettings } from "./store.ts";

test("finds Upstash settings with or without a prefix", () => {
  assert.deepEqual(redisSettings({ KV_REST_API_URL: "u", KV_REST_API_TOKEN: "t" }), { url: "u", token: "t" });
  assert.deepEqual(
    redisSettings({ STORAGE_KV_REST_API_URL: "u2", STORAGE_KV_REST_API_TOKEN: "t2" }),
    { url: "u2", token: "t2" },
  );
  assert.deepEqual(
    redisSettings({ UPSTASH_REDIS_REST_URL: "u3", UPSTASH_REDIS_REST_TOKEN: "t3" }),
    { url: "u3", token: "t3" },
  );
  assert.deepEqual(redisSettings({}), { url: undefined, token: undefined });
});
