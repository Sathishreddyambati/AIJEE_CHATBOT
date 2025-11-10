import React, { useState } from "react";

interface Message {
  user: string;
  bot: string;
}

function App() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim()) return;

    const newMessage = { user: input, bot: "..." };
    setMessages([...messages, newMessage]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("http://localhost:3001/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: newMessage.user }),
      });

      const data = await res.json();
      const reply = data.reply || "No reply from AI.";

      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1].bot = reply;
        return updated;
      });
    } catch (error) {
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1].bot = "Error contacting the server.";
        return updated;
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <h1 className="text-2xl font-bold text-center mb-4">
        🤖 AI JEE Mains Chatbot
      </h1>
      <div className="max-w-2xl mx-auto bg-white p-4 rounded shadow">
        <div className="space-y-3 mb-4">
          {messages.map((msg, i) => (
            <div key={i} className="border-b pb-2">
              <p>
                <strong>You:</strong> {msg.user}
              </p>
              <p className="text-blue-700">
                <strong>AI:</strong> {msg.bot}
              </p>
            </div>
          ))}
        </div>
        <div className="flex">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a JEE question..."
            className="border p-2 flex-grow rounded-l"
          />
          <button
            onClick={handleSend}
            disabled={loading}
            className="bg-blue-600 text-white px-4 rounded-r"
          >
            {loading ? "..." : "Send"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;