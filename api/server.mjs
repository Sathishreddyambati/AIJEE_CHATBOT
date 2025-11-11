// api/server.mjs
import express from "express";
import cors from "cors";
import fetch from "node-fetch";
import dotenv from "dotenv";
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";
const USE_MOCK_IF_NO_KEY = true; // set false later if you want strict behavior

app.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ error: "No message provided" });

    // Quick local fallback if key not set (so frontend/testing won't break)
    if (!GEMINI_API_KEY) {
      console.warn("GEMINI_API_KEY not set; returning mock reply (use real key in Render env).");
      if (USE_MOCK_IF_NO_KEY) {
        return res.json({
          reply:
            "Mock reply: I can't call Gemini because the API key is missing. Please set GEMINI_API_KEY in environment variables for live responses.",
          debug: { missingKey: true },
        });
      } else {
        return res.status(500).json({ error: "GEMINI_API_KEY not configured" });
      }
    }

    // Build request to Google Gemini (v1beta1 generateContent)
    const endpoint = `https://generativelanguage.googleapis.com/v1beta1/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;

    const bodyPayload = {
      // safe, minimal payload shape for text generation
      // "instances" style is not used in v1beta1 here — use contents/candidates approach
      // We'll use the simple "contents" object expected in many examples
      // Provide a system prompt + user message text
      // (Google's API varies; this is a safe format many use)
      // NOTE: you may need to change if your Google account requires different fields
      contents: [
        {
          // `parts` or `text` may be available
          parts: [
            {
              text: `You are an expert JEE Mains tutor. Explain step-by-step: ${message}`,
            },
          ],
        },
      ],
      // Keep response smallish for now
      // the actual API may support other params — they will be ignored if unsupported.
      maxOutputTokens: 512,
    };

    // Call Gemini
    const r = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(bodyPayload),
    });

    // Log status and raw response text for debugging (will appear in Render logs)
    const status = r.status;
    const raw = await r.text(); // get raw text so we can log and still parse if possible
    console.log("Gemini status:", status);
    console.log("Gemini raw response:", raw);

    // Try parse JSON safely
    let data;
    try {
      data = raw ? JSON.parse(raw) : {};
    } catch (parseErr) {
      console.warn("Failed to JSON.parse Gemini response:", parseErr);
      // return helpful error for debugging
      return res.status(502).json({
        error: "Gemini returned non-JSON response",
        details: raw,
      });
    }

    // If Gemini returned an error object
    if (data?.error) {
      console.error("Gemini API error object:", data.error);
      // include message & any code in response so client can show useful text
      return res.status(502).json({
        error: "Gemini API returned an error",
        details: data.error,
      });
    }

    // Typical successful shape: data.candidates[0].content.parts[0].text
    const replyFromCandidates =
      data?.candidates?.[0]?.content?.[0]?.parts?.[0]?.text ||
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      data?.candidates?.[0]?.content?.parts?.[0] ||
      data?.candidates?.[0]?.content?.parts ||
      data?.candidates?.[0]?.content?.parts?.join?.(" ") ||
      data?.candidates?.[0]?.content?.[0]?.text;

    // Another fallback common shape:
    const altReply =
      data?.candidates?.[0]?.output?.[0]?.content?.[0]?.text ||
      data?.candidates?.[0]?.output?.text ||
      data?.output?.[0]?.content?.[0]?.text ||
      data?.result;

    const reply = replyFromCandidates || altReply || data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (reply) {
      return res.json({ reply });
    }

    // If we reach here, we couldn't locate a reply text — return the entire parsed object for debug
    console.error("No reply text found in Gemini response. Full parsed data:", data);
    return res.status(502).json({
      error: "No reply found in Gemini response",
      details: data,
    });
  } catch (err) {
    console.error("Server error while calling Gemini:", err);
    return res.status(500).json({ error: "Gemini API request failed", details: String(err) });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`✅ Chatbot backend running on port ${PORT}`));
