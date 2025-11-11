// ✅ api/server.mjs — Gemini (MakerSuite Free API) Full Version
import express from "express";
import cors from "cors";
import fetch from "node-fetch";
import dotenv from "dotenv";
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// Health check endpoint
app.get("/", (req, res) => {
  res.send("✅ Gemini Chatbot backend (MakerSuite) is running fine!");
});

// Chat endpoint
app.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ error: "No message provided" });
    }

    if (!GEMINI_API_KEY) {
      return res.status(500).json({ error: "Missing Gemini API key" });
    }

    // ✅ Correct endpoint for MakerSuite API key
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateText?key=${GEMINI_API_KEY}`;

    // ✅ Body format supported by MakerSuite “generateText” API
    const body = {
      prompt: { text: `You are a Physics tutor. Explain step-by-step: ${message}` },
      temperature: 0.4,
      candidateCount: 1,
    };

    // Call Gemini API
    const r = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    // ✅ Capture full raw response for debugging
    const status = r.status;
    const raw = await r.text();
    console.log("Gemini HTTP status:", status);
    console.log("Gemini raw text:", raw);

    // Try to parse JSON safely
    let data = {};
    try {
      data = raw ? JSON.parse(raw) : {};
    } catch (parseErr) {
      console.warn("⚠️ Failed to parse Gemini response:", parseErr);
      return res.status(502).json({
        error: "Gemini returned non-JSON response",
        details: raw,
      });
    }

    // Try all possible response fields
    let reply =
      data?.candidates?.[0]?.output ||
      data?.candidates?.[0]?.content ||
      data?.candidates?.[0]?.text ||
      data?.text ||
      data?.output ||
      null;

    // Some Gemini responses use `outputText`
    if (!reply && data?.candidates?.[0]?.outputText) {
      reply = data.candidates[0].outputText;
    }

    // If no reply found, just log full data for debugging
    if (!reply) {
      console.warn("⚠️ Gemini returned empty or unknown format:", JSON.stringify(data, null, 2));
      return res.status(502).json({
        error: "No reply found in Gemini response",
        details: data,
      });
    }

    // ✅ Successful reply
    res.json({ reply, debugStatus: status });
  } catch (err) {
    console.error("🔥 Server error:", err);
    res.status(500).json({
      error: "Internal server error",
      details: String(err),
    });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🚀 Gemini Chatbot backend (MakerSuite) running on port ${PORT}`);
});
