import type { ExplanationLevel } from "../types.js";

export const getPrompt = (text: string, contentType: string, level: ExplanationLevel): string => {
    const contentContext = contentType ? `The content is of type ${contentType}.` : '';
    switch (level) {
        case 'eli5':
            return `Explain the following text content in a simple way that a 5-year-old can understand. ${contentContext} Text: "${text}"`;
        case 'Standard':
            return `Explain the following text content in a clear and concise manner. ${contentContext} Text: "${text}"`;
        case 'DeepDive':
            return `Provide a detailed explanation of the following text content, including background information and context. ${contentContext} Text: "${text}"`;
        default:
            const _exhaustive: never = level; // Ensure all cases are handled
             return _exhaustive;
    }
}