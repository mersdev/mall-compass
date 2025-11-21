import { GoogleGenAI, Type } from "@google/genai";
import { MALL_MAP_CONTEXT } from '../constants';
import { ParkingAnalysis } from '../types';

const initGemini = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.error("API Key is missing!");
    throw new Error("API Key is missing");
  }
  return new GoogleGenAI({ apiKey });
};

export const analyzeParkingLocation = async (input: { image?: string, text?: string }): Promise<ParkingAnalysis> => {
  const ai = initGemini();
  
  const parts: any[] = [
    { text: MALL_MAP_CONTEXT }
  ];

  if (input.image) {
    // Clean base64 string if it contains data URI prefix
    const cleanBase64 = input.image.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, "");
    parts.push({ text: "Analyze this parking image. Identify the floor, zone, and nearest landmarks based on the map data provided." });
    parts.push({
      inlineData: {
        mimeType: 'image/jpeg',
        data: cleanBase64
      }
    });
  }

  if (input.text) {
    parts.push({ text: `The user manually entered their parking location as: "${input.text}". Identify the floor, zone, and nearest landmarks based on this text and the map data. If the text matches a specific zone or number pattern in the map, use that. If it's generic, provide the best estimate.` });
  }

  // Fallback check
  if (!input.image && !input.text) {
    throw new Error("No input provided for analysis");
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: parts
      },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            floor: { type: Type.STRING, enum: ['LG', 'G', '1F', 'Unknown'] },
            zone: { type: Type.STRING },
            nearestShops: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING } 
            },
            nearestLift: { type: Type.STRING },
            description: { type: Type.STRING }
          },
          required: ['floor', 'zone', 'nearestShops', 'description']
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as ParkingAnalysis;
    }
    
    throw new Error("No response text generated");

  } catch (error) {
    console.error("Gemini Analysis Failed:", error);
    return {
      floor: 'Unknown',
      zone: 'Unknown',
      nearestShops: [],
      nearestLift: 'Unknown',
      description: "Could not analyze the location specifically. Please rely on your saved input."
    };
  }
};