import { Ratelimit } from "@upstash/ratelimit";
import { getRedis } from "./upstash";

let _ratelimit: Ratelimit | null = null;

export function getRatelimit(): Ratelimit {
  if (!_ratelimit) {
    _ratelimit = new Ratelimit({
      redis: getRedis(),
      limiter: Ratelimit.slidingWindow(5, "60 s"),
      analytics: true,
      prefix: "@upstash/ratelimit",
    });
  }
  return _ratelimit;
}
