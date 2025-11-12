import express from "express";
import fetch from "node-fetch";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config(); // Load environment variables

const app = express();

// Middleware setup
app.use(cors());
app.use(express.json());

// Hugging Face API Key from environment variables
const hfApiKey = process.env.HF_API_KEY;

// Hugging Face API URL for model inference
const huggingFaceApiUrl = "https://api-inference.huggingface.co/models/Qwen/Qwen3-VL-4B-Instruct"; // Replace YOUR_MODEL_NAME with the correct model name from Hugging Face

// Handle the /chat route for user input
app.post("/chat", async (req, res) => {
  const { message } = req.body;
  if (!message) {
    return res.status(400).json({ error: "No message provided" });
  }

  try {
    // Sending the request to Hugging Face API for text generation
    const response = await fetch(huggingFaceApiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${hfApiKey}`, // Authorization with Hugging Face API Key
      },
      body: JSON.stringify({
        inputs: message,
      }),
    });

    // If the API request is successful, get the response
    const data = await response.json();

    // Check if the response contains a valid output
    if (data && data[0] && data[0].generated_text) {
      return res.json({
        reply: data[0].generated_text, // Return the generated response from Hugging Face model
      });
    } else {
      return res.status(500).json({
        error: "No reply from model",
      });
    }
  } catch (err) {
    console.error("Error:", err);
    return res.status(500).json({
      error: "Server error",
      details: err.message,
    });
  }
});

// Start the server
const port = process.env.PORT || 3001;
app.listen(port, () => {
  console.log(`✅ Server running on port ${port}`);
});
