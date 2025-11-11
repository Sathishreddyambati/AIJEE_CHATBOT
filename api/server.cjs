// ✅ api/server.cjs (ES Module + Render compatible)
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import fetch from "node-fetch";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Health check route
app.get("/", (req, res) => {
  res.send("✅ AI JEE Chatbot backend is running properly!");
});

// Main chat route
app.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ error: "No message provided" });
    }

    const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
    if (!OPENAI_API_KEY) {
      console.error("❌ Missing OpenAI API key");
      return res.status(500).json({ error: "Server configuration error" });
    }

    // Call OpenAI API
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini", // You can change to gpt-3.5-turbo if needed
        messages: [
          { role: "system", content: "You are an expert JEE Mains tutor. Explain each step clearly and logically." },
          { role: "user", content: message },
        ],
        max_tokens: 600,
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("❌ OpenAI API Error:", response.status, errorText);
      return res.status(502).json({ error: "OpenAI API request failed", details: errorText });
    }

    const data = await response.json();
    const reply = data?.choices?.[0]?.message?.content || "⚠️ No valid response from AI.";
    res.json({ reply });
  } catch (err) {
    console.error("🔥 Server error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`🚀 AI JEE Chatbot backend running on port ${PORT}`));
