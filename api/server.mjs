import express from "express"; // Importing express
import fetch from "node-fetch"; // For HTTP requests to Hugging Face or other APIs
import dotenv from "dotenv"; // To load environment variables from the .env file

dotenv.config(); // Loads environment variables from .env

const app = express(); // Initialize the Express app

app.use(express.json()); // Middleware to parse JSON requests

// Route to handle chat
app.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ error: "No message provided" });

    // Call Hugging Face or your selected API here
    const response = await fetch("https://api-inference.huggingface.co/models/your-model-name", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.HF_API_KEY}`, // Using Hugging Face API Key from .env file
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        inputs: message,
      }),
    });

    const data = await response.json();
    const reply = data?.generated_text || "Sorry, I couldn’t find an answer."; // Extract the reply
    res.json({ reply }); // Send the reply back to the user
  } catch (err) {
    console.error("Error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// Start the server
const PORT = process.env.PORT || 10000; // Set the port for the server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
