import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { ExplainRequestSchema, type Env} from './types.js'
import { ApiError } from './errors/ApiError.js';
import { ExplanationService } from './services/explanation-service.js';

const app = new Hono<Env>()

app.use('*', async (c, next) => {
  const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.0-flash';
  
  // This populates c.var.config for all routes
  c.set('config', {
    GEMINI_API_KEY: process.env.GEMINI_API_KEY || '',
    GEMINI_MODEL: GEMINI_MODEL,
    GEMINI_API_URL: `https://api.generativeai.google.com/v1beta2/models/${GEMINI_MODEL}:generateContent`,
    CACHE_TTL_MS: parseInt(process.env.CACHE_TTL_MS || '7200000'),
    MAX_RETRIES: parseInt(process.env.MAX_RETRIES || '5'),
    RETRIES: parseInt(process.env.RETRIES || '1'),
    RETRY_DELAY_MS: parseInt(process.env.RETRY_DELAY_MS || '2000'),
  });

  if (!c.var.config.GEMINI_API_KEY) {
    console.warn("Warning: GEMINI_API_KEY is not set.");
  }

  await next();
});

app.get('/', (c) => {
  return c.text('Hello Hono!')
})

app.post("/explain", async (c) => {
  try {
    // Validate and parse request body
    const body = await c.req.json();
    const request = ExplainRequestSchema.parse(body);

    // Initialize the service (usually via dependency injection or config)
    const explanationService = new ExplanationService(c.var.config);

    console.log(
      `Processing request ${request.requestId} for user ${request.userId}`,
    );

    //Send back response with explanation
    const result = await explanationService.getExplanation(request);
    return c.json(result, 200);
  } catch (err) {
    // If it's already an ApiError (from Zod), rethrow it
    if (err instanceof ApiError) {
      throw err;
    }

    // Log unexpected errors and wrap in ApiError
    console.error(`Unexpected error:`, err);
    throw new ApiError("Internal server error", 500);
  }
});

serve({
  fetch: app.fetch,
  port: 3000
})
