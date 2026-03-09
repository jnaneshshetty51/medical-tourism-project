/**
 * Simple in-memory rate limiter for Next.js API routes.
 * For production at scale, replace with Upstash Redis rate limiting.
 */

interface RateLimitEntry {
    count: number;
    resetAt: number;
}

const store = new Map<string, RateLimitEntry>();

// Clean up expired entries every 5 minutes
if (typeof globalThis !== 'undefined') {
    setInterval(() => {
        const now = Date.now();
        for (const [key, entry] of store.entries()) {
            if (entry.resetAt < now) store.delete(key);
        }
    }, 5 * 60 * 1000);
}

export interface RateLimitOptions {
    /** Max requests allowed in the window */
    limit: number;
    /** Window size in seconds */
    windowSeconds: number;
}

export interface RateLimitResult {
    allowed: boolean;
    remaining: number;
    resetAt: number;
}

/**
 * Check and increment rate limit for a given key.
 * Returns whether the request is allowed.
 */
export function checkRateLimit(key: string, options: RateLimitOptions): RateLimitResult {
    const now = Date.now();
    const windowMs = options.windowSeconds * 1000;

    let entry = store.get(key);

    if (!entry || entry.resetAt < now) {
        entry = { count: 0, resetAt: now + windowMs };
        store.set(key, entry);
    }

    entry.count++;

    const remaining = Math.max(0, options.limit - entry.count);
    const allowed = entry.count <= options.limit;

    return { allowed, remaining, resetAt: entry.resetAt };
}

/**
 * Get rate limit key from request headers (IP-based).
 */
export function getRateLimitKey(request: Request, prefix: string): string {
    const forwarded = request.headers.get('x-forwarded-for');
    const ip = forwarded ? forwarded.split(',')[0].trim() : 'unknown';
    return `${prefix}:${ip}`;
}

/**
 * Returns a 429 response with Retry-After header.
 */
export function rateLimitExceededResponse(resetAt: number): Response {
    const retryAfterSeconds = Math.ceil((resetAt - Date.now()) / 1000);
    return new Response(
        JSON.stringify({ error: 'Too many requests. Please try again later.' }),
        {
            status: 429,
            headers: {
                'Content-Type': 'application/json',
                'Retry-After': String(retryAfterSeconds),
                'X-RateLimit-Reset': String(Math.ceil(resetAt / 1000)),
            },
        }
    );
}
