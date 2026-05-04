import NodeCache from 'node-cache';
import type { Request, Response, NextFunction } from 'express';

// LRU-style in-memory cache with TTL
const cache = new NodeCache({ stdTTL: 30, checkperiod: 15, useClones: false });

export { cache };

/**
 * Cache middleware factory.
 * Usage: router.get('/stats', cacheMiddleware(30), handler)
 */
export function cacheMiddleware(ttlSeconds = 30) {
  return (req: Request, res: Response, next: NextFunction) => {
    const key = `__cache__${req.originalUrl}`;
    const hit = cache.get<string>(key);
    if (hit) {
      res.setHeader('X-Cache', 'HIT');
      res.setHeader('Content-Type', 'application/json');
      res.send(hit);
      return;
    }

    const originalJson = res.json.bind(res);
    res.json = (body) => {
      cache.set(key, JSON.stringify(body), ttlSeconds);
      res.setHeader('X-Cache', 'MISS');
      return originalJson(body);
    };
    next();
  };
}

export function bustCache(pattern?: string) {
  if (pattern) {
    cache.keys().filter((k) => k.includes(pattern)).forEach((k) => cache.del(k));
  } else {
    cache.flushAll();
  }
}
