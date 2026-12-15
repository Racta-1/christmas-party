import { Redis } from "@upstash/redis";

/** The few storage operations the app needs. Values are plain strings. */
export interface Store {
  hgetall(key: string): Promise<Record<string, string>>;
  hget(key: string, field: string): Promise<string | null>;
  hset(key: string, field: string, value: string): Promise<void>;
  hdel(key: string, field: string): Promise<void>;
  get(key: string): Promise<string | null>;
  /** Sets the key only if it doesn't exist yet. */
  setnx(key: string, value: string): Promise<void>;
}

function redisStore(url: string, token: string): Store {
  const redis = new Redis({ url, token, automaticDeserialization: false });
  return {
    async hgetall(key) {
      return ((await redis.hgetall(key)) as Record<string, string> | null) ?? {};
    },
    async hget(key, field) {
      return ((await redis.hget(key, field)) as string | null) ?? null;
    },
    async hset(key, field, value) {
      await redis.hset(key, { [field]: value });
    },
    async hdel(key, field) {
      await redis.hdel(key, field);
    },
    async get(key) {
      return ((await redis.get(key)) as string | null) ?? null;
    },
    async setnx(key, value) {
      await redis.set(key, value, { nx: true });
    },
  };
}

// In-memory store for local development only. Data is lost on restart.
function memoryStore(): Store {
  const g = globalThis as unknown as { __partyMem?: Map<string, unknown> };
  const mem = (g.__partyMem ??= new Map());
  const hash = (key: string) => {
    if (!mem.has(key)) mem.set(key, new Map<string, string>());
    return mem.get(key) as Map<string, string>;
  };
  return {
    async hgetall(key) {
      return Object.fromEntries(hash(key));
    },
    async hget(key, field) {
      return hash(key).get(field) ?? null;
    },
    async hset(key, field, value) {
      hash(key).set(field, value);
    },
    async hdel(key, field) {
      hash(key).delete(field);
    },
    async get(key) {
      return (mem.get(key) as string | undefined) ?? null;
    },
    async setnx(key, value) {
      if (!mem.has(key)) mem.set(key, value);
    },
  };
}

export class DatabaseNotConfigured extends Error {}

/**
 * Finds the Upstash settings Vercel adds when you connect the database.
 * Depending on how it was connected, the names can be KV_REST_API_URL,
 * UPSTASH_REDIS_REST_URL, or either of those with a custom prefix
 * (for example STORAGE_KV_REST_API_URL).
 */
export function redisSettings(env: Record<string, string | undefined> = process.env): { url?: string; token?: string } {
  const pick = (suffixes: string[]) => {
    for (const suffix of suffixes) {
      if (env[suffix]) return env[suffix];
      const key = Object.keys(env).find((k) => k.endsWith(`_${suffix}`) && env[k]);
      if (key) return env[key];
    }
    return undefined;
  };
  return {
    url: pick(["KV_REST_API_URL", "UPSTASH_REDIS_REST_URL"]),
    token: pick(["KV_REST_API_TOKEN", "UPSTASH_REDIS_REST_TOKEN"]),
  };
}

let store: Store | undefined;

export function getStore(): Store {
  if (store) return store;
  const { url, token } = redisSettings();
  if (url && token) {
    store = redisStore(url, token);
  } else if (process.env.NODE_ENV !== "production") {
    console.warn("No Redis settings found, using an in-memory store.");
    store = memoryStore();
  } else {
    throw new DatabaseNotConfigured(
      "Database not configured: connect Upstash for Redis to this Vercel project, then redeploy.",
    );
  }
  return store;
}
