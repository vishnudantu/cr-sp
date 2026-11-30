import { LoginRateLimiter, type RateLimitResult } from './auth-core'
import { RedisRateLimiter } from './redis-rate-limiter'

// Rate limiter used for login attempts. Prefers the Redis-backed shared instance
// when REDIS_URL is configured (production multi-replica), falls back to the
// local LoginRateLimiter for development/single-replica deployments.
export const loginRateLimiter: AuthRateLimiter =
  process.env.REDIS_URL !== undefined
    ? new RedisRateLimiter(process.env.REDIS_URL)
    : new LoginRateLimiter()

// Same bounded limiter used for password changes, keyed by authenticated account
// so a stolen session cannot be used for unlimited password guessing.
export const passwordRateLimiter = new LoginRateLimiter({ maxAttempts: 5 })

// Both LoginRateLimiter (sync) and RedisRateLimiter (async) satisfy this.
// Callers must `await` the result of check/fail/succeed to support both.
export interface AuthRateLimiter {
  check: (key: string) => RateLimitResult | Promise<RateLimitResult>
  fail: (key: string) => void | Promise<unknown>
  succeed: (key: string) => void | Promise<unknown>
}

export function loginAttemptKey(request: Request, email: string): string {
  const forwardedAddress = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  const address = forwardedAddress || 'local'
  return `${address}:${email}`
}
