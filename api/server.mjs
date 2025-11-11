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

app.get("/", (req, res) => {
  res.send("✅ Gemini Chatbot (MakerSuite version) is running fine!");
});

app.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ error: "No message provided" });
    }

    if (!GEMINI_API_KEY) {
      return res.status(500).json({ error: "Missing Gemini API key" });
    }

    // ✅ Correct endpoint for MakerSuite free API key
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateText?key=${GEMINI_API_KEY}`;

    // ✅ MakerSuite-compatible body format
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt: {
          text: `You are an expert JEE Mains tutor. Explain clearly and step by step: ${message}`,
        },
        temperature: 0.4,
        candidateCount: 1,
      }),
    });

    const data = await response.json();

    console.log("Gemini raw response:", JSON.stringify(data, null, 2));

    const reply =
      data?.candidates?.[0]?.output ||
      data?.candidates?.[0]?.content ||
      data?.candidates?.[0]?.text ||
      data?.text ||
      "Sorry, I couldn’t find an answer.";

    return res.json({ reply });
  } catch (error) {
    console.error("🔥 Server error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`🚀 Gemini Chatbot (MakerSuite) running on port ${PORT}`));
