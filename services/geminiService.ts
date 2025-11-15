import { GoogleGenAI, Type } from "@google/genai";
import { NutritionInfo } from "../types";

// Note: This file was deleted in a previous step and is now being re-created.

const getNutritionInfo = async (itemName: string): Promise<NutritionInfo> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Provide approximate nutritional information (calories, sugar, protein) for a standard serving of "${itemName}". Return the data as a clean JSON object.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            calories: {
              type: Type.STRING,
              description: 'e.g., "150 kcal"',
            },
            sugar: {
              type: Type.STRING,
              description: 'e.g., "20g"',
            },
            protein: {
              type: Type.STRING,
              description: 'e.g., "1g"',
            },
          },
          required: ["calories", "sugar", "protein"],
        },
      },
    });

    const jsonString = response.text.trim();
    const parsedJson = JSON.parse(jsonString);
    
    // Basic validation to ensure the response has the expected shape
    if (parsedJson.calories && parsedJson.sugar && parsedJson.protein) {
        return parsedJson as NutritionInfo;
    } else {
        throw new Error("Invalid format for nutritional info from API.");
    }

  } catch (error) {
    console.error("Error fetching nutritional info from Gemini API:", error);
    // Provide a fallback or re-throw the error
    throw new Error(`Could not fetch nutritional information for ${itemName}.`);
  }
};


export default getNutritionInfo;
