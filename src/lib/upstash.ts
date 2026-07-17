import { Redis } from "@upstash/redis";
import { Index } from "@upstash/vector";

let _redis: Redis | null = null;
let _vector: Index | null = null;

export function getRedis(): Redis {
  if (!_redis) {
    const url = process.env.UPSTASH_REDIS_REST_URL;
    const token = process.env.UPSTASH_REDIS_REST_TOKEN;
    if (!url || !token) throw new Error("Upstash Redis env vars not configured");
    _redis = new Redis({ url, token });
  }
  return _redis;
}

export function getVector(): Index {
  if (!_vector) {
    const url = process.env.UPSTASH_VECTOR_REST_URL;
    const token = process.env.UPSTASH_VECTOR_REST_TOKEN;
    if (!url || !token) throw new Error("Upstash Vector env vars not configured");
    _vector = new Index({ url, token });
  }
  return _vector;
}
