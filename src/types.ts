import { z } from "zod";
type ExplanationLevel = "eli5" | "Standard" | "DeepDive";

type Env = {
  Variables: {
    config: {
      GEMINI_API_KEY: string;
      GEMINI_MODEL: string;
      GEMINI_API_URL: string;
      CACHE_TTL_MS: number;
      MAX_RETRIES: number;
      RETRY_DELAY_MS: number;
      RETRIES: number;
    };
  };
};

interface ExplanationRequest {
  text: string;
  contentType: string;
  level: ExplanationLevel;
  userId: string;
  requestId: string;
}

interface ExplanationResponse {
  requestId: string;
  explanation: string;
  level: ExplanationLevel;
  processingMs: number;
  modelUsed: string;
  cached?: boolean;
}

interface GeminiResponse{
    candidates: Array<{
        content:{
            parts: Array<{
                text: string;
            }>;
        }
    }>;
    promptFeedback?:{
        blockReason?: string;
        rating?: number;
    }
}

interface CachedExplanation {
  explanation: string;
  level: ExplanationLevel;
  timestamp: number;
  processingMs: number;
  modelUsed: string;
}

const ExplainRequestSchema = z.object({
    text: z.string().min(1, "Text cannot be empty").max(5000, "Text is too long"),
    contentType: z.string().min(1, "Content type cannot be empty"),
    level: z.enum(["eli5", "Standard", "DeepDive"]),
    userId: z.string().min(1, "User ID cannot be empty"),
    requestId: z.string().min(1, "Request ID cannot be empty"),
});

export type { Env, ExplanationRequest, ExplanationResponse, ExplanationLevel, CachedExplanation, GeminiResponse };
export { ExplainRequestSchema };