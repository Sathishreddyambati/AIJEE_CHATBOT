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
  res.send("✅ Gemini Chatbot backend is running fine!");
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

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateText?key=${GEMINI_API_KEY}`;

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt: {
          text: `You are an AI JEE Mains tutor. Answer this in step-by-step clear explanation: ${message}`,
        },
        temperature: 0.4,
        candidateCount: 1,
      }),
    });

    const data = await response.json();

    // Debug logging (will appear in Render logs)
    console.log("Gemini raw response:", JSON.stringify(data, null, 2));

    // ✅ Handle different response structures from Gemini
    let reply =
      data?.candidates?.[0]?.output ||
      data?.candidates?.[0]?.content ||
      data?.candidates?.[0]?.text ||
      data?.candidates?.[0]?.output_text ||
      data?.text ||
      data?.output ||
      data?.candidates?.[0]?.safetyRatings?.[0]?.category ||
      null;

    // Gemini sometimes puts the text under 'candidates[0].content.parts[0].text'
    if (!reply && data?.candidates?.[0]?.content?.parts?.length) {
      reply = data.candidates[0].content.parts
        .map((p) => (p.text ? p.text : ""))
        .join(" ")
        .trim();
    }

    if (!reply) {
      reply = "Sorry, I couldn’t find an answer.";
      console.warn("⚠️ Gemini returned empty response. Check Render logs for raw output.");
    }

    return res.json({ reply });
  } catch (error) {
    console.error("🔥 Server error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () =>
  console.log(`🚀 Gemini Chatbot backend running successfully on port ${PORT}`)
);
