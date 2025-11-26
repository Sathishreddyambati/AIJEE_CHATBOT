import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import fetch from "node-fetch";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 10000;

// Root route
app.get("/", (req, res) => {
  res.send("✅ Bytez Chatbot server is running successfully!");
});

// Chat endpoint
app.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!process.env.BYTEZ_API_KEY) {
      return res.status(500).json({ error: "BYTEZ_API_KEY not found in environment" });
    }

    // Bytez API call
    const response = await fetch("https://api.bytez.com/v1/models/Qwen/Qwen3-0.6B/run", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.BYTEZ_API_KEY}`
      },
      body: JSON.stringify({
        input: [
          {
            role: "user",
            content: message
          }
        ]
      })
    });

    const data = await response.json();

    if (data.error) {
      console.error("Bytez API Error:", data.error);
      return res.status(500).json({ error: data.error });
    }

    // Check output
    const reply = data.output?.[0]?.content || "Sorry, I couldn’t find an answer.";
    res.json({ reply });

  } catch (error) {
    console.error("Server Error:", error);
    res.status(500).json({ error: "Server error", details: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Bytez Chatbot server running on port ${PORT}`);
});
