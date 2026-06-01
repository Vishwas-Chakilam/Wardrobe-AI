import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });
dotenv.config();
import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

function getGeminiApiKey(): string | undefined {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === "missing" || key === "YOUR_API_KEY") return undefined;
  return key;
}

function stripDataUrlPrefix(imageBase64: string): { mimeType: string; base64Data: string } {
  const mimeTypeMatch = imageBase64.match(/^data:([^;]+);base64,/);
  const mimeType = mimeTypeMatch?.[1] ?? "image/jpeg";
  const base64Data = mimeTypeMatch
    ? imageBase64.slice(mimeTypeMatch[0].length)
    : imageBase64.replace(/^data:image\/[^;]+;base64,/, "");
  return { mimeType, base64Data };
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "50mb" }));

  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    console.warn(
      "GEMINI_API_KEY is not set. Create .env.local with your key from https://aistudio.google.com/apikey"
    );
  }

  const ai = apiKey
    ? new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { "User-Agent": "aistudio-build" } },
      })
    : null;

  app.post("/api/wardrobe/analyze-image", async (req, res) => {
    try {
      if (!ai) {
        return res.status(503).json({
          error: "GEMINI_API_KEY is not configured. Add it to .env.local and restart the dev server.",
        });
      }

      const { imageBase64 } = req.body;
      if (!imageBase64) return res.status(400).json({ error: "Missing imageBase64" });

      const { mimeType, base64Data } = stripDataUrlPrefix(imageBase64);

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [
          { inlineData: { mimeType, data: base64Data } },
          { text: "Analyze this item (clothing, shoes, jewelry, watches, or accessories). Provide a concise name for it. Detect its main category (Clothing, Shoes, Jewelry, Watches, Accessories), its specific sub-category (like Shirts, Trousers, Sarees, Sneakers, etc.), primary color, and pattern. Return JSON." }
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              mainCategory: { 
                type: Type.STRING,
                description: "Must be exactly one of: Clothing, Shoes, Jewelry, Watches, Accessories",
                // @ts-ignore
                enum: ["Clothing", "Shoes", "Jewelry", "Watches", "Accessories"]
              },
              subCategory: { type: Type.STRING },
              primaryColor: { type: Type.STRING },
              pattern: { type: Type.STRING }
            },
            required: ["name", "mainCategory", "subCategory", "primaryColor", "pattern"]
          }
        }
      });
      
      const jsonResponse = JSON.parse(response.text?.trim() || "{}");
      res.json(jsonResponse);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Failed to analyze image" });
    }
  });

  app.post("/api/wardrobe/generate-outfit", async (req, res) => {
    try {
      if (!ai) {
        return res.status(503).json({
          error: "GEMINI_API_KEY is not configured. Add it to .env.local and restart the dev server.",
        });
      }

      const { occasion, time, weather, skinTone, vibe, availableClothes } = req.body;

      const clothesData = availableClothes.map((c: any) => ({
        id: c.id,
        name: c.name,
        category: c.mainCategory,
        subCategory: c.subCategory,
        primaryColor: c.primaryColor,
      }));

      const sysInstruction = `You are an expert personal stylist and master of color theory. Recommend a highly aesthetic, cohesive outfit using ONLY the provided wardrobe items. 
      Context: Occasion=${occasion||"N/A"}, Time=${time||"N/A"}, Weather=${weather||"N/A"}, Skin Tone=${skinTone||"N/A"}, Vibe/Mood=${vibe||"N/A"}.
      You must select items that make a harmonious, stylish outfit (e.g., top, bottom, footwear, accessories) based on current fashion trends and color theory to compliment the skin tone and occasion.
      Return a list of selected item IDs and a concise reasoning string explaining the aesthetic vibe, color pairing, and why it works for the parameters.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Available Wardrobe: ${JSON.stringify(clothesData)}. Build a great outfit.`,
        config: {
          systemInstruction: sysInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              itemIds: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                description: "Array of selected clothing item IDs" 
              },
              reasoning: { type: Type.STRING, description: "Styling explanation" }
            }
          }
        }
      });

      const recommendation = JSON.parse(response.text?.trim() || "{}");
      res.json(recommendation);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Failed to generate outfit" });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
