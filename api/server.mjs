import fetch from "node-fetch"; // Import fetch for HTTP requests

// Replace this URL with the correct Hugging Face Inference API URL
const hfAPIUrl = "https://api-inference.huggingface.co/models/<model_name>";
const apiKey = process.env.HF_API_KEY; // Using the API key stored in the .env file

// Handle the request for the chatbot
app.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ error: "No message provided" });

    // Sending message to Hugging Face's model
    const response = await fetch(hfAPIUrl, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        inputs: message,
      }),
    });

    const data = await response.json();
    const reply = data?.generated_text || "Sorry, I couldn’t find an answer.";
    res.json({ reply });
  } catch (err) {
    console.error("Error:", err);
    res.status(500).json({ error: "Server error" });
  }
});
