
import { GoogleGenAI, GenerateContentResponse, Part, Modality } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const textModel = 'gemini-3-flash-preview';
const visionModel = 'gemini-2.5-flash-image'; 
const ttsModel = 'gemini-2.5-flash-preview-tts';

/**
 * Cleans the response from Gemini to extract the JSON part from a markdown code block.
 * @param text The text response from the model.
 * @returns A clean JSON string.
 */
const cleanJson = (text: string | undefined): string => {
    if (!text) {
        return JSON.stringify({
          rating: 0,
          feedbackText: "Sorry, the AI response was empty.",
          suggestions: ["Please try again."],
        });
    }
    const match = text.match(/```json\s*([\s\S]*?)\s*```/);
    if (match && match[1]) {
        return match[1];
    }
    return text.trim();
};

export const getFeedbackForText = async (prompt: string, userText: string): Promise<string> => {
  try {
    const fullPrompt = `${prompt}\n\nAnalyze the following text and provide feedback. Focus on being encouraging and constructive for someone with dysgraphia. Provide a numeric rating from 1 to 10 (1=needs a lot of work, 10=excellent), a short feedback paragraph, and a few actionable suggestions. Format the output as a JSON object with keys: "rating", "feedbackText", "suggestions" (an array of strings).\n\nText to analyze:\n"""\n${userText}\n"""`;
    
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: textModel,
      contents: fullPrompt,
    });
    return cleanJson(response.text);
  } catch (error) {
    console.error("Error getting feedback from Gemini:", error);
    return JSON.stringify({
      rating: 0,
      feedbackText: "Sorry, I couldn't get feedback at the moment. Please try again.",
      suggestions: [],
    });
  }
};

export const checkSpelling = async (text: string): Promise<string> => {
    try {
        const prompt = `Identify misspelled words in the following text. For each misspelled word, provide a few correct suggestions. Format the output as a JSON array of objects with keys "word" (the misspelled word) and "suggestions" (an array of strings). If no errors are found, return an empty array [].
        
        Text: "${text}"`;
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: textModel,
            contents: prompt,
        });
        return cleanJson(response.text);
    } catch (error) {
        console.error("Error checking spelling:", error);
        return "[]";
    }
};

export const generateParagraph = async (topic: string, prompt: string): Promise<string> => {
    try {
        const fullPrompt = `Topic: ${topic}\n\nPrompt: ${prompt}\n\nGenerate a single, well-structured paragraph based on the topic and prompt. The paragraph should be easy to read and suitable for a writing exercise.`;
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: textModel,
            contents: fullPrompt,
        });
        return response.text?.trim() ?? "Failed to generate paragraph. The model returned an empty response.";
    } catch (error) {
        console.error("Error generating paragraph from Gemini:", error);
        return "Failed to generate a paragraph. Please check your connection or try a different prompt.";
    }
};

export const analyzeHandwriting = async (base64Image: string, mimeType: string, context: string): Promise<string> => {
    try {
        const imagePart: Part = {
            inlineData: {
                data: base64Image,
                mimeType,
            },
        };

        const textPart: Part = {
            text: `This is a handwritten text sample. The user provided the following context: "${context}". Please analyze the handwriting based on neatness, grammar, and contextual accuracy. Provide a numeric rating from 1 to 10 (1=needs a lot of work, 10=excellent), a short feedback paragraph, and a few actionable suggestions for improvement. Be encouraging. Format the output as a JSON object with keys: "rating", "feedbackText", "suggestions" (an array of strings).`,
        };
        
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: visionModel,
            contents: { parts: [imagePart, textPart] },
        });

        return cleanJson(response.text);
    } catch (error) {
        console.error("Error analyzing handwriting with Gemini:", error);
        return JSON.stringify({
            rating: 0,
            feedbackText: "Sorry, I couldn't analyze the handwriting at the moment. Please try again.",
            suggestions: [],
        });
    }
};

export const generateSpeech = async (text: string): Promise<string> => {
    if (!text.trim()) {
        throw new Error("Input text cannot be empty.");
    }
    try {
        const ttsResponse: GenerateContentResponse = await ai.models.generateContent({
            model: ttsModel,
            contents: [{ parts: [{ text }] }],
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: {
                      prebuiltVoiceConfig: { voiceName: 'Kore' },
                    },
                },
            },
        });
        
        const base64Audio = ttsResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        
        if (!base64Audio) {
            throw new Error("Failed to get audio data from the model.");
        }

        return base64Audio;
    } catch (error) {
        console.error("Error in speech generation service:", error);
        throw new Error("Failed to generate speech. Please try again.");
    }
};

export const getScrambledWord = async (difficulty: 'Easy' | 'Medium' | 'Hard'): Promise<string> => {
    const lengthMap = {
        'Easy': '4-6',
        'Medium': '7-9',
        'Hard': '10-12'
    };
    try {
        const prompt = `Generate a JSON object with two keys: "original" and "scrambled". The "original" value should be a common English word with a length of ${lengthMap[difficulty]} letters. The "scrambled" value should be its letters in a random order. Ensure the scrambled word is not the same as the original. Example: {"original": "planet", "scrambled": "tnlape"}`;

        const response: GenerateContentResponse = await ai.models.generateContent({
            model: textModel,
            contents: prompt,
        });

        return cleanJson(response.text);
    } catch (error) {
        console.error("Error getting scrambled word:", error);
        return JSON.stringify({ original: "error", scrambled: "rorre" });
    }
};

export const getJumbledSentence = async (difficulty: 'Easy' | 'Medium' | 'Hard'): Promise<string> => {
    const complexityMap = {
        'Easy': 'a very simple sentence (5-7 words) suitable for a first-grade reading level.',
        'Medium': 'a sentence of moderate complexity (8-12 words) suitable for a fourth-grade reading level.',
        'Hard': 'a more complex sentence (13-18 words) with varied vocabulary, suitable for a seventh-grade reading level.'
    };
    try {
        const prompt = `Generate a JSON object with two keys: "original" and "jumbled". The "original" value should be ${complexityMap[difficulty]} The "jumbled" value should be an array of the words from the original sentence in a random order. Example: {"original": "The quick brown fox jumps.", "jumbled": ["jumps.", "The", "fox", "quick", "brown"]}`;
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: textModel,
            contents: prompt,
        });
        return cleanJson(response.text);
    } catch (error) {
        console.error("Error getting jumbled sentence:", error);
        return JSON.stringify({ original: "Could not generate a sentence.", jumbled: ["Error", "in", "API."] });
    }
};

export const getWordHint = async (word: string): Promise<string> => {
    try {
        const prompt = `Generate a JSON object with one key: "hint". The value should be a short, simple hint for the word "${word}". The hint should not contain the word itself. Example: {"hint": "A celestial body that orbits a star."}`;

        const response: GenerateContentResponse = await ai.models.generateContent({
            model: textModel,
            contents: prompt,
        });

        return cleanJson(response.text);
    } catch (error) {
        console.error("Error getting word hint:", error);
        return JSON.stringify({ hint: "Sorry, could not generate a hint." });
    }
};

export const correctGrammar = async (text: string): Promise<string> => {
    try {
        const prompt = `Correct any grammatical errors, spelling mistakes, and punctuation in the following text. Return only the fully corrected text, with no extra formatting, labels, or explanations.\n\nText to correct:\n"""\n${text}\n"""`;
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: textModel,
            contents: prompt,
        });
        return response.text?.trim() ?? "Could not correct the text.";
    } catch (error) {
        console.error("Error correcting grammar:", error);
        return "Sorry, an error occurred while correcting the text.";
    }
};
