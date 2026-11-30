import Redis from 'ioredis'
import type { RateLimitResult } from './auth-core'

// Shared distributed rate limiter using Redis.
// Keys are per-email with a sliding window. The Redis Lua script atomically
// increments the counter, resets TTL, and returns the current count and TTL.
// This ensures that rate limiting works correctly across multiple application
// replicas sharing the same Redis instance.

const REDIS_URL = process.env.REDIS_URL ?? 'redis://localhost:6379'

export class RedisRateLimiter {
  private readonly client: Redis

  constructor(url?: string) {
    this.client = new Redis(url ?? REDIS_URL)
  }

  /**
   * Check whether a request is allowed. Returns { allowed, retryAfterSeconds }.
   * The key should be a string that uniquely identifies the rate-limited entity
   * (e.g., an IP address or an authenticated user identifier).
   */
  async check(key: string, options?: {
    maxAttempts?: number
    windowMs?: number
  }): Promise<RateLimitResult> {
    const { maxAttempts = 5, windowMs = 15 * 60 * 1000 } = options ?? {}
    const now = Math.floor(Date.now() / 1000)
    const windowKey = `${key}:${Math.floor(now / (windowMs / 1000))}`
    const luaScript = `
      local current = redis.call('INCR', KEYS[1])
      if tonumber(current) == 1 then
        redis.call('EXPIRE', KEYS[1], ARGV[2])
      end
      local count = tonumber(current)
      local ttl = redis.call('TTL', KEYS[1])
      if count > tonumber(ARGV[1]) then
        return { false, math.max(1, ttl) }
      else
        return { true, nil }
      end
    `
    const result = (await this.client.eval(luaScript, 1, windowKey, maxAttempts, windowMs / 1000)) as [boolean, number | null]
    const allowed = result[0] === true
    const retryAfter = result[1] !== null ? Math.ceil(result[1] as number) : 0
    return { allowed, retryAfterSeconds: retryAfter }
  }

  /**
   * Record a failed attempt. Returns the current count and remaining TTL.
   */
  async fail(key: string, options?: {
    maxAttempts?: number
    windowMs?: number
  }): Promise<{ count: number; ttl?: number }> {
    const { maxAttempts = 5, windowMs = 15 * 60 * 1000 } = options ?? {}
    const now = Math.floor(Date.now() / 1000)
    const windowKey = `${key}:${Math.floor(now / (windowMs / 1000))}`
    const luaScript = `
      local current = redis.call('INCR', KEYS[1])
      if tonumber(current) == 1 then
        redis.call('EXPIRE', KEYS[1], ARGV[2])
      end
      local count = tonumber(current)
      local ttl = redis.call('TTL', KEYS[1])
      return { count, ttl }
    `
    const result = (await this.client.eval(luaScript, 1, windowKey, maxAttempts, windowMs / 1000)) as [number, number | null]
    return { count: result[0], ttl: result[1] !== null ? result[1] : undefined }
  }

  /**
   * Record a successful attempt (delete the key).
   */
  async succeed(key: string, options?: {
    windowMs?: number
  }): Promise<void> {
    const { windowMs = 15 * 60 * 1000 } = options ?? {}
    const now = Math.floor(Date.now() / 1000)
    const windowKey = `${key}:${Math.floor(now / (windowMs / 1000))}`
    await this.client.del(windowKey)
  }

  async close(): Promise<void> {
    await this.client.quit()
  }
}

// Default shared instance — uses the REDIS_URL env var or falls back to localhost.
export const sharedRedisRateLimiter = new RedisRateLimiter()

export function getRedisRateLimiter(): RedisRateLimiter {
  return sharedRedisRateLimiter
}
