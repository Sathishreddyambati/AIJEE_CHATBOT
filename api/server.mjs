// api/server.mjs
import express from "express";
import cors from "cors";
import fetch from "node-fetch";
import dotenv from "dotenv";
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

app.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ error: "No message provided" });

    if (!GEMINI_API_KEY) {
      return res.status(500).json({ error: "Missing Gemini API key" });
    }

    // ✅ Correct endpoint for MakerSuite keys
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateText?key=${GEMINI_API_KEY}`;

    // ✅ Correct request body format for text generation
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt: {
          text: `You are an expert JEE Mains tutor. Explain step-by-step: ${message}`,
        },
        temperature: 0.4,
        candidateCount: 1,
      }),
    });

    const data = await response.json();

    // ✅ Extract reply
    const reply =
      data?.candidates?.[0]?.output ||
      data?.candidates?.[0]?.content ||
      data?.output ||
      data?.text ||
      "Sorry, I couldn’t find an answer.";

    if (reply) {
      return res.json({ reply });
    }

    console.log("Gemini full response (debug):", data);
    return res.status(502).json({ error: "No reply found in Gemini response", details: data });
  } catch (err) {
    console.error("Server error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`🚀 Gemini Chatbot backend running on port ${PORT}`));
