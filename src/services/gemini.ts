import { GoogleGenerativeAI } from '@google/generative-ai';
import { MOCK_RECIPES } from '../store/mockData';

// Initialize Gemini with API Key (should be in .env)
// For now, we'll check if the key is available
const API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY;

const genAI = API_KEY ? new GoogleGenerativeAI(API_KEY) : null;

export const analyzeFridgeImage = async (base64Image: string) => {
    if (!genAI) {
        throw new Error('Gemini API Key is missing. Please set EXPO_PUBLIC_GEMINI_API_KEY in your .env file.');
    }

    try {
        console.log("Analyzing image with Gemini...", "Key available:", !!API_KEY);
        // Use specific model version
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

        const prompt = `
        Analyze this image of a refrigerator or food items. 
        Identify all the visible ingredients.
        Return ONLY a valid JSON array of objects, where each object has:
        - "name": string (the name of the ingredient)
        - "category": string (e.g., "Dairy", "Vegetable", "Fruit", "Meat", "Pantry")
        - "estimatedQuantity": string (e.g., "1 bottle", "approx 200g", "half full")
        
        Do not include any markdown formatting or backticks. Just the raw JSON.
        If no food is visible, return an empty array [].
        `;

        const image = {
            inlineData: {
                data: base64Image,
                mimeType: "image/jpeg",
            },
        };

        const result = await model.generateContent([prompt, image]);
        const response = await result.response;
        const text = response.text();

        // Clean up the text if it contains markdown code blocks
        const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();

        return JSON.parse(cleanedText);
    } catch (error: any) {
        console.error("Gemini Analysis Error:", error);

        // FAIL-SAFE: Return Mock Ingredients if API fails
        if (error.message?.includes('429') || error.status === 429 || error.message?.includes('Quota')) {
            return [
                { name: "Avocado", category: "Produce", estimatedQuantity: "2" },
                { name: "Sourdough Bread", category: "Bakery", estimatedQuantity: "1 loaf" },
                { name: "Eggs", category: "Dairy", estimatedQuantity: "6" }
            ];
        }

        throw error;
    }
};

export const generateRecipesFromIngredients = async (ingredients: string[]) => {
    if (!genAI) throw new Error('Gemini API Key missing');

    try {
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

        const prompt = `
        Create 5 distinct recipes using these ingredients: ${ingredients.join(', ')}.
        You can assume standard pantry staples (oil, salt, pepper, etc.).
        
        Return ONLY a valid JSON array of recipe objects. Each object must strictly follow this structure:
        {
            "id": "generate unique string id",
            "title": "Recipe Title",
            "description": "Short appetizing description",
            "image": "https://source.unsplash.com/featured/?food,${ingredients[0]}", 
            "prepTime": "e.g. 15 min",
            "calories": "e.g. 450",
            "difficulty": "Easy" | "Medium" | "Hard",
            "dietaryTags": ["Vegetarian", "Keto", etc],
            "ingredients": [{"id": "1", "name": "Ingredient Name", "amount": "Quantity"}],
            "steps": ["Step 1", "Step 2"]
        }
        
        Do not include markdown. Just JSON.
        `;

        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();

        return JSON.parse(cleanedText);
    } catch (error: any) {
        console.error("Recipe Generation Error:", error);

        // FAIL-SAFE: Return Mock Recipes if API fails (Rate Limit or Quota)
        if (error.message?.includes('429') || error.status === 429 || error.message?.includes('Quota')) {
            console.log("Creation failed due to quota. returning mocks.");
            // Return modified mocks with unique IDs to allow saving multiples
            return MOCK_RECIPES.map(r => ({ ...r, id: Math.random().toString() }));
        }
        throw error;
    }
};
