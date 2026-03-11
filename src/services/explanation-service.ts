// explanation-service.ts
import { ApiError } from "../errors/ApiError.js";
import { getCached, retryWithBackoff, setCached } from "./cache.js";
import { callGeminiAPI } from "./gemini.js";
import { getPrompt } from "./prompt.js";

export class ExplanationService {
  constructor(private config: any) {}

  async getExplanation(request: any) {
    const { text, contentType, level, requestId } = request;
    const startTime = Date.now();

    // 1. Check Cache
    const cached = getCached(
      text,
      contentType,
      level,
      this.config.CACHE_TTL_MS,
    );
    if (cached) {
      console.log(`Cache hit for request ${requestId}`);
      return {
        ...cached,
        requestId,
        processingMs: Date.now() - startTime,
        cached: true,
      };
    }

    // 2. Generate Prompt & Call API
    const prompt = getPrompt(text, contentType, level);
    let explanation: string;

    try {
      explanation = await retryWithBackoff(
        () => callGeminiAPI(prompt, this.config),
        this.config.MAX_RETRIES,
        this.config.RETRIES,
        this.config.RETRY_DELAY_MS,
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      if (message.includes("Rate limit exceeded")) {
        throw new ApiError(message, 429, this.config.RETRY_DELAY_MS);
      }
      if (message.includes("Content blocked")) {
        throw new ApiError(message, 400);
      }
      throw new ApiError(`Failed to get explanation: ${message}`, 500);
    }

    const totalProcessingMs = Date.now() - startTime;

    // 3. Set Cache
    const result = {
      explanation,
      level,
      processingMs: totalProcessingMs,
      modelUsed: this.config.GEMINI_MODEL,
    };

    setCached(text, contentType, level, {
      ...result,
      timestamp: Date.now(),
    });

    return { ...result, requestId, cached: false };
  }
}
