// api/server.mjs — Final Gemini-Pro (MakerSuite Free Key) version
import express from "express";
import cors from "cors";
import fetch from "node-fetch";
import dotenv from "dotenv";
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

app.get("/", (_, res) => {
  res.send("✅ Gemini (MakerSuite - gemini-pro) backend running!");
});

app.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;
    if (!message)
      return res.status(400).json({ error: "No message provided" });
    if (!GEMINI_API_KEY)
      return res.status(500).json({ error: "Missing Gemini API key" });

    // ✅ Correct endpoint for MakerSuite "gemini-pro"
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`;

    const body = {
      contents: [
        {
          parts: [
            {
              text: `You are an expert JEE Mains physics tutor. Explain this step-by-step: ${message}`,
            },
          ],
        },
      ],
    };

    const r = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const status = r.status;
    const raw = await r.text();
    console.log("Gemini HTTP status:", status);
    console.log("Gemini raw text:", raw);

    let data = {};
    try {
      data = raw ? JSON.parse(raw) : {};
    } catch {
      return res.status(502).json({
        error: "Non-JSON response from Gemini",
        details: raw,
      });
    }

    // ✅ Extract correct text
    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      data?.candidates?.[0]?.content?.[0]?.parts?.[0]?.text ||
      data?.candidates?.[0]?.content?.[0]?.text ||
      data?.text ||
      "Sorry, I couldn’t find an answer.";

    res.json({ reply, debugStatus: status });
  } catch (err) {
    console.error("Server error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () =>
  console.log(`🚀 Gemini (MakerSuite - gemini-pro) server running on port ${PORT}`)
);
