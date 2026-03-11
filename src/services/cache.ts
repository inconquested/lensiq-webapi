/**
 * In-memory cache implementation for storing Gemini API responses.
 * Each cache entry includes the response data and a timestamp to manage expiration.
 * Redis wil be implemented in the future for better performance and scalability
 * for production.
 */
import type { CachedExplanation, ExplanationLevel } from "../types.js";

const cache = new Map<string, CachedExplanation>();

const getCachedKey = (text: string, contentType: string, level: ExplanationLevel): string => {
    return `${contentType}:${level}:${text.substring(0, 100).replace(/\s+/g, ' ').trim()}`; 
}

const getCached = (text: string, contentType: string, level: ExplanationLevel, cacheTTL: number): CachedExplanation | null => {
    const key = getCachedKey(text, contentType, level);
    const cached = cache.get(key);
    if (cached) {
        const now = Date.now();
        if (now - cached.timestamp < cacheTTL) {
            return cached;
        } else {
            cache.delete(key); // Remove expired entry
            return null;
        }
    }
    return null;
}

const setCached = (
  text: string,
  contentType: string,
  level: ExplanationLevel,
  data: CachedExplanation,
): void => {
  const key = getCachedKey(text, contentType, level);
  cache.set(key, data);
};

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const retryWithBackoff = async <T>(
    fn: () => Promise<T>,
    maxAttempts: number = 3,
    retries: number = 1,
    delayMs: number): Promise<T> => {
        try{
            return await fn();
        } catch(err){
           if(retries >= maxAttempts){
                throw err;
           }
           const delay = delayMs * Math.pow(2, retries - 1); // Exponential backoff
           console.warn(`Attempt ${retries} failed. Retrying in ${delay} ms...`);
           await sleep(delay);
           return retryWithBackoff(fn, maxAttempts, retries + 1, delay);
        }
}

export { getCached, setCached, retryWithBackoff };