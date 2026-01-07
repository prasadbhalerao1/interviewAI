// lib/rateLimiter.js
import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";

// Check if Upstash Redis is configured
const isRedisConfigured =
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN;

let ratelimit;

if (isRedisConfigured) {
  const redis = new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.UPSTASH_REDIS_REST_TOKEN,
  });

  ratelimit = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10000, "10 s"), // 10000 requests per 10 seconds - very flexible
  });
} else {
  // Mock rate limiter that always allows requests when Redis is not configured
  console.warn(
    "[Rate Limiter] Upstash Redis not configured - rate limiting disabled"
  );
  ratelimit = {
    limit: async () => ({ success: true }),
  };
}

export { ratelimit };
