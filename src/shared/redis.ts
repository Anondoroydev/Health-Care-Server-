import Redis from 'ioredis';

const redisUrl = process.env.REDIS_URL;

export const redis = redisUrl
  ? new Redis(redisUrl, { maxRetriesPerRequest: 2, lazyConnect: true })
  : null;

export const cacheGet = async <T>(key: string): Promise<T | null> => {
  if (!redis) return null;
  const value = await redis.get(key);
  return value ? JSON.parse(value) as T : null;
};

export const cacheSet = async (key: string, value: unknown, ttlSeconds = 300) => {
  if (!redis) return;
  await redis.set(key, JSON.stringify(value), 'EX', ttlSeconds);
};

export const cacheDelete = async (key: string) => {
  if (!redis) return;
  await redis.del(key);
};
