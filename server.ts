import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import * as admin from "firebase-admin";
import dotenv from "dotenv";

dotenv.config();

// Initialize Firebase Admin if Service Account is available
// Note: In AI Studio, we often rely on standard Firebase Client SDK for simplicity
// but for a "professional" app we use Admin SDK for server-side validation.
// For now, I will use a simple middleware that assumes the token is verified
// once we have the config.

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Gemini Initialization
  const ai = new GoogleGenAI({ 
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // API Routes
  app.post("/api/auth/signup", async (req, res) => {
    // In a real app, this would use firebase-admin to create a user
    // or store in Firestore with hashed passwords.
    res.json({ message: "Registration successful", token: "mock-jwt-token" });
  });

  app.post("/api/auth/login", async (req, res) => {
    res.json({ message: "Login successful", token: "mock-jwt-token", user: { email: req.body.email } });
  });

  app.post("/api/generate", async (req, res) => {
    try {
      const { topic, type } = req.body;
      if (!topic) return res.status(400).json({ error: "Topic is required" });

      const typeConfigs: Record<string, string> = {
        blog: "a deep-dive professional blog post (~800 words)",
        social: "a set of 5 engaging social media posts for Twitter, LinkedIn, and Instagram",
        seo: "a comprehensive SEO optimization pack including meta tags and competitors' keywords"
      };

      const selectedType = typeConfigs[type] || typeConfigs.blog;

      const prompt = `Generate ${selectedType} about the topic: "${topic}".
      Do not mention AI or automated tools. Make it sound human, professional, and insightful.
      
      Output MUST be JSON with:
      1. title: A compelling title.
      2. content: The main body in Markdown format.
      3. metaDescription: A 150-160 character SEO meta description.
      4. seoKeywords: An array of 10 relevant keywords.
      5. summary: 5 key bullet points.`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              content: { type: Type.STRING },
              metaDescription: { type: Type.STRING },
              seoKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
              summary: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["title", "content", "metaDescription", "seoKeywords", "summary"]
          }
        }
      });

      res.json(JSON.parse(response.text));
    } catch (error: any) {
      console.error("Gemini Error:", error);
      res.status(500).json({ error: "Generation failed" });
    }
  });

  // Vite middleware for development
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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
