import type { GeminiResponse } from "../types.js";

export const callGeminiAPI = async (prompt: string, config: any): Promise<string> => {
    const url = config.GEMINI_API_URL;
    const response = await fetch(url,{
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
            contents: [
                {
                    parts: [
                        {
                            text: prompt
                        }
                    ],
                }
            ],
            generationConfig: {
                temperature: 0.7,
                topP: 0.9,
                topK: 40,
                maxOutputTokens: 2048,
            },
            safetySettings: [
                {
                    category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
                    threshold: "HARM_THRESHOLD_BLOCK_MEDIUM_ABOVE"
                },
                {
                    category: "HARM_CATEGORY_VIOLENCE",
                    threshold: "HARM_THRESHOLD_BLOCK_MEDIUM_ABOVE"
                },
                {
                    category: "HARM_CATEGORY_HATE_SPEECH",
                    threshold: "HARM_THRESHOLD_BLOCK_MEDIUM_ABOVE"
                },
                {
                    category: "HARM_CATEGORY_DANGEROUS_CONTENT",
                    threshold: "HARM_THRESHOLD_BLOCK_MEDIUM_ABOVE"
                },
                {
                    category: "HARM_CATEGORY_HARASSMENT",
                    threshold: "HARM_THRESHOLD_BLOCK_MEDIUM_ABOVE"
                }
            ],
         })
    });
    if (!response.ok) {
        const error = await response.json();
        const errorMessage = error.error?.message || 'Unknown error';
        
        if (response.status === 429) {
            throw new Error(`Rate limit exceeded: ${errorMessage}`);
        }
        throw new Error(`Gemini API error: ${errorMessage}`);
    }
    const data: GeminiResponse = await response.json() as GeminiResponse;
    if(data.promptFeedback?.blockReason){
        throw new Error(`Content blocked by Gemini API: ${data.promptFeedback.blockReason}`);
    }
    const text = data.candidates[0].content.parts?.[0]?.text;
    if(text === undefined || text === "") {
        throw new Error("No valid response from Gemini API");
    }
    return text;
}