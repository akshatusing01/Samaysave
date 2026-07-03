import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client Lazily
let ai: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!ai) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY environment variable is missing.");
      return null;
    }
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return ai;
}

// AI Coach Endpoints
app.post("/api/gemini/advice", async (req, res) => {
  try {
    const { profile } = req.body;
    const client = getGeminiClient();

    if (!client) {
      return res.json({
        advice: `Bhai/Behen, setup achha hai par Gemini API key thoda gayab lag raha hai. Par tension mat lo! Daily goal standard set karo aur focus shuru karo. Aaj tum apna 100% dene wale ho! 🎯`,
        quote: "Bas 25 min focus aur phir jo marzi kar lena.",
        quoteAuthor: "Hinglish Focus Coach",
        fallback: true,
      });
    }

    const identity = profile?.identity || "Student";
    const subIdentity = profile?.subIdentity || "General";
    const age = profile?.age || 20;
    const goal = profile?.focusGoalMinutes || 60;

    const systemPrompt = `You are a witty, relatable, and super supportive Indian focus coach who speaks in an energetic Hinglish tone (Hindi written in English alphabets with casual English words mixed in). Adapt your tone to the user's profile: Identity: ${identity}, Subtype: ${subIdentity}, Age: ${age}. Younger users should get fun, light, and trending language, while older users get a clean, warm, yet witty Hinglish layout. Always avoid rude or insulting remarks. Keep it highly relatable, motivating, and youth-friendly.`;

    const userPrompt = `The user is a ${age}-year-old ${identity} specializing as a "${subIdentity}". Their daily attention goal is ${goal} minutes. Give them a personalized attention advice and a funny motivational Hinglish focus quote. Output MUST follow the JSON schema provided.`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            advice: {
              type: Type.STRING,
              description: "Witty Hinglish advice tailored to their identity, age, and focus goals.",
            },
            quote: {
              type: Type.STRING,
              description: "A funny and relatable Hinglish motivational quote about distraction/focus.",
            },
            quoteAuthor: {
              type: Type.STRING,
              description: "A funny fake Indian character name as the quote author.",
            },
          },
          required: ["advice", "quote", "quoteAuthor"],
        },
      },
    });

    const data = JSON.parse(response.text || "{}");
    res.json(data);
  } catch (error: any) {
    console.error("Error in advice generation:", error);
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/gemini/feedback", async (req, res) => {
  try {
    const { session, profile } = req.body;
    const client = getGeminiClient();

    if (!client) {
      return res.json({
        feedback: `Kamaal kar diya! Tumne ${session.durationMinutes} min ka session complete kiya. Focus level top notch lag raha hai, keep it up! 👍`,
        fallback: true,
      });
    }

    const type = session.type || "custom";
    const duration = session.durationMinutes || 25;
    const distractions = session.distractionCount || 0;
    const notes = session.notes || "";
    const identity = profile?.identity || "Professional";

    const systemPrompt = `You are an energetic Hinglish Focus Coach. Give the user a funny, constructive feedback message on completing their focus session. Appreciate their efforts, call out distractions with lighthearted banter, and make them feel proud. Avoid toxic positivity and keep the tone very relatable, witty, and supportive (Indian vibe).`;

    const userPrompt = `User completed a ${duration} minutes "${type}" focus session with ${distractions} distractions. They added these session notes: "${notes}". They identify as a ${identity}. Provide feedback based on these metrics. Keep it short and funny.`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            feedback: {
              type: Type.STRING,
              description: "Lighthearted Hinglish feedback with humor, appreciation, or gentle roasting.",
            },
          },
          required: ["feedback"],
        },
      },
    });

    const data = JSON.parse(response.text || "{}");
    res.json(data);
  } catch (error: any) {
    console.error("Error in feedback generation:", error);
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/gemini/nudge", async (req, res) => {
  try {
    const { app: targetApp, reason, profile } = req.body;
    const client = getGeminiClient();

    if (!client) {
      return res.json({
        nudge: `Arey yaar, ${targetApp} pe kya hi bacha hai dekhne ko? 5 min ka bolke tum 50 min barbaad karoge. Padh lo ya kaam kar lo, badhiya career banega!`,
        fallback: true,
      });
    }

    const identity = profile?.identity || "Student";
    const subIdentity = profile?.subIdentity || "Aspirant";

    const systemPrompt = `You are a witty, hilarious Indian companion. Your job is to stop the user from opening distracting apps by giving a funny, relatable, and custom Hinglish nudge. The nudge should make them think twice, using Hinglish humor, popular Indian internet slangs, and references. Keep it extremely brief (1-2 sentences).`;

    const userPrompt = `The user is trying to open the app "${targetApp}" because: "${reason}". They are a ${identity} (${subIdentity}). Generate a hilarious, direct, and custom deterrent nudge to stop them from scrolling.`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            nudge: {
              type: Type.STRING,
              description: "A funny and sharp Hinglish message to discourage opening the app.",
            },
          },
          required: ["nudge"],
        },
      },
    });

    const data = JSON.parse(response.text || "{}");
    res.json(data);
  } catch (error: any) {
    console.error("Error in nudge generation:", error);
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/gemini/summary", async (req, res) => {
  try {
    const { logs, profile } = req.body;
    const client = getGeminiClient();

    const totalFocus = logs?.totalFocus || 0;
    const totalDistractions = logs?.totalDistractions || 0;
    const mostOpened = logs?.mostOpened || "Instagram";

    if (!client) {
      return res.json({
        patternExplanation: `Bhai, your focus total is ${totalFocus} mins. Distractions: ${totalDistractions} times. Most opened app is ${mostOpened}. Looking like a steady start! Keep pushing.`,
        summary: "Kaam chal raha hai badhiya, bas Reels thoda kam karo.",
        suggestions: [
          "Focus session shuru karne se pehle phone dushre kamre me rkh do.",
          "Apne sub-identity ke doston ke sath target share karo.",
        ],
        fallback: true,
      });
    }

    const identity = profile?.identity || "Freelancer";

    const systemPrompt = `You are a humorous Indian habit analyst. Your job is to look at focus stats and explain distraction patterns in a super funny, relatable Hinglish way. Give the user custom, light-hearted, yet realistic Indian-style suggestions to fix their focus.`;

    const userPrompt = `Analyze these stats:
- Total Focus Time: ${totalFocus} minutes
- Total Distraction Intercepts triggered: ${totalDistractions}
- Most targeted distraction app: ${mostOpened}
- User Identity: ${identity}

Provide a humorous pattern explanation, a witty overall summary, and 2 unique practical Indian focus hacks. Output must be valid JSON according to the schema.`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            patternExplanation: {
              type: Type.STRING,
              description: "A hilarious Hinglish breakdown of their distraction pattern (e.g. 'Dopamine loop' or 'BGMI addiction').",
            },
            summary: {
              type: Type.STRING,
              description: "A clever 1-line overall summary.",
            },
            suggestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Exactly two practical, humor-heavy suggestions tailored for an Indian user.",
            },
          },
          required: ["patternExplanation", "summary", "suggestions"],
        },
      },
    });

    const data = JSON.parse(response.text || "{}");
    res.json(data);
  } catch (error: any) {
    console.error("Error in summary generation:", error);
    res.status(500).json({ error: error.message });
  }
});

// Vite Setup for Dev vs Prod
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
