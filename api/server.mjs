// api/server.mjs

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import Bytez from "bytez.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// ✅ Initialize Bytez SDK
const sdk = new Bytez(process.env.BYTEZ_API_KEY);

// ✅ Choose model (you can change if needed)
const model = sdk.model("Qwen/Qwen3-4B-Instruct-2507");

// 🧠 AI Chat Endpoint
app.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message)
      return res.status(400).json({ error: "No message provided" });

    // Send user message to Bytez model
    const { error, output } = await model.run([
      {
        role: "user",
        content: message
      }
    ]);

    if (error) {
      console.error("Bytez Error:", error);
      return res.status(500).json({ error: "Bytez model error", details: error });
    }

    // Extract and send the AI's reply
    const reply = output?.[0]?.content || "Sorry, I couldn’t find an answer.";
    res.json({ reply });
  } catch (err) {
    console.error("Server Error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`🚀 Bytez Chatbot running on port ${PORT}`));
