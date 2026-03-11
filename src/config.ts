const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3-flash-preview';
const GEMINI_API_URL = 'https://api.generativeai.google.com/v1beta2/models/' + GEMINI_MODEL + ':generateContent';
const CACHE_TTL_MS = process.env.CACHE_TTL_MS ? parseInt(process.env.CACHE_TTL_MS) : 7200000; // Default to 2 hours
const MAX_RETRIES = process.env.MAX_RETRIES ? parseInt(process.env.MAX_RETRIES) : 5;
const RETRY_DELAY_MS = process.env.RETRY_DELAY_MS ? parseInt(process.env.RETRY_DELAY_MS) : 2000; // Default to 2 seconds
if (!GEMINI_API_KEY) {
    console.error("Error: GEMINI_API_KEY environment variable is not set.");
}