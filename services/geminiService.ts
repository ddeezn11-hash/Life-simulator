
import { GoogleGenAI, Type } from "@google/genai";
import { TileType, LevelData } from "../types";

// Fix: Initialized GoogleGenAI strictly using process.env.API_KEY as required by guidelines.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateLevel = async (theme: string): Promise<LevelData | null> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Create a 12x12 side-view platformer level. Theme: ${theme}.
      
      Rules:
      1. Bottom 2-3 rows should be DIRT or GROUND.
      2. The layer immediately above the ground should be GRASS.
      3. The rest should be SKY.
      4. Place some TREE and CLOUD tiles for decoration in the sky.
      5. Place a GOAL (flag) at the far right on top of a GRASS tile.
      6. Use WALL tiles sparingly as floating platforms.
      
      Available Tile Types: SKY, GROUND, DIRT, GRASS, TREE, CLOUD, GOAL, WALL.
      
      Return a 12x12 grid as a JSON object.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            description: { type: Type.STRING },
            grid: {
              type: Type.ARRAY,
              items: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            }
          },
          required: ["name", "description", "grid"]
        }
      }
    });

    // Fix: Access text directly as a property from the response object.
    const data = JSON.parse(response.text.trim()) as LevelData;
    return data;
  } catch (error) {
    console.error("Gemini Error:", error);
    return null;
  }
};
