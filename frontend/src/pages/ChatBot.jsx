import React, { useState } from "react";

const ChatBot = () => {
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "👋 Hello! I’m your medical assistant. Please describe your problem.",
    },
  ]);
  const [input, setInput] = useState("");

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = { sender: "user", text: input };
    setMessages((prev) => [...prev, userMessage]);

    try {
      const response = await fetch("http://localhost:4000/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: input }),
      });

      const data = await response.json();

      let botText = "⚠️ Sorry, I couldn’t process that.";
      if (Array.isArray(data) && data[0]?.generated_text) {
        botText = data[0].generated_text;
      } else if (data?.generated_text) {
        botText = data.generated_text;
      } else if (data?.error) {
        botText = `⚠️ ${data.error}`;
      }

      // ✅ Add bot message to state
      setMessages((prev) => [...prev, { sender: "bot", text: botText }]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: "❌ Error connecting to AI service." },
      ]);
    }

    setInput("");
  };

  return (
    <div className="max-w-2xl mx-auto p-4">
      <h2 className="text-2xl font-bold mb-4">🩺 AI Medical Assistant</h2>
      <div className="border rounded-lg p-3 h-96 overflow-y-auto bg-gray-50">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`mb-2 ${
              msg.sender === "user" ? "text-right" : "text-left"
            }`}
          >
            <span
              className={`inline-block px-3 py-2 rounded-lg ${
                msg.sender === "user"
                  ? "bg-blue-500 text-white"
                  : "bg-gray-300 text-black"
              }`}
            >
              {msg.text}
            </span>
          </div>
        ))}
      </div>

      <div className="flex mt-3">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your symptoms..."
          className="flex-1 border rounded-l-lg p-2"
        />
        <button
          onClick={sendMessage}
          className="bg-blue-600 text-white px-4 rounded-r-lg"
        >
          Send
        </button>
      </div>

      <p className="text-xs text-gray-500 mt-2">
        ⚠️ Disclaimer: This chatbot is for informational purposes only and is
        not a substitute for professional medical advice.
      </p>
    </div>
  );
};

export default ChatBot;
