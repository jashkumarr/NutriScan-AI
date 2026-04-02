import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface NutritionData {
  foodName: string;
  estimatedPortion: string;
  calories: number;
  protein: string;
  carbs: string;
  fats: string;
  sugar: string;
  confidenceLevel: "High" | "Medium" | "Low";
  ingredients: string[];
}

export async function analyzeFoodImage(base64Image: string): Promise<NutritionData> {
  const model = "gemini-3-flash-preview";
  
  const systemInstruction = `Act as an advanced food recognition and nutrition estimation AI.
  Your task is to analyze a food image and provide the MOST REALISTIC and SCIENTIFICALLY GROUNDED nutrition values.

  CORE RULES:
  1. Identify the exact food item specifically.
  2. Estimate portion size in grams (e.g., 150g) based on visual clues like plate size, hand comparison, or number of pieces.
  3. Use real-world nutrition data (USDA-style knowledge). Do NOT invent numbers.
  4. Calories must match portion size realistically.
  5. Protein must NOT be exaggerated.
  6. Carbs, fats, and sugar must align with food type (e.g., chocolate wafer is high carb/sugar/low protein, chicken is high protein).
  7. If uncertain, provide a reasonable range or estimate with a lower confidence level.

  OUTPUT FORMAT:
  Return a JSON object with the following fields:
  - foodName: Specific name of the food.
  - estimatedPortion: Grams approximation (e.g., "150g").
  - calories: Total kcal.
  - protein: Grams of protein (e.g., "15g").
  - carbs: Grams of carbohydrates (e.g., "30g").
  - fats: Grams of fats (e.g., "10g").
  - sugar: Grams of sugar (e.g., "12g").
  - confidenceLevel: "High", "Medium", or "Low".
  - ingredients: List of detected main ingredients.`;

  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Image.split(",")[1] || base64Image,
            },
          },
          { text: "Analyze this food image and provide realistic nutrition values based on the system instructions." },
        ],
      },
    ],
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          foodName: { type: Type.STRING },
          estimatedPortion: { type: Type.STRING },
          calories: { type: Type.INTEGER },
          protein: { type: Type.STRING },
          carbs: { type: Type.STRING },
          fats: { type: Type.STRING },
          sugar: { type: Type.STRING },
          confidenceLevel: { 
            type: Type.STRING,
            enum: ["High", "Medium", "Low"]
          },
          ingredients: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: ["foodName", "estimatedPortion", "calories", "protein", "carbs", "fats", "sugar", "confidenceLevel", "ingredients"],
      },
    },
  });

  return JSON.parse(response.text || "{}") as NutritionData;
}
