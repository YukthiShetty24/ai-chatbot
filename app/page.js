"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function Home() {
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function sendMessage() {
    if (!message.trim() || loading) return;

    const userMessage = message.trim();

    const updatedChat = [
      ...chat,
      { role: "user", content: userMessage },
    ];

    setChat(updatedChat);
    setMessage("");
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: updatedChat,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong");
      }

      setChat([
        ...updatedChat,
        { role: "assistant", content: data.reply },
      ]);
    } catch (err) {
      setError(err.message || "Unable to connect. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white flex flex-col">

      {/* Header */}
      <header className="border-b border-slate-800 p-5 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-blue-400">
          AI Chatbot
        </h1>

        <button
          onClick={() => {
            setChat([]);
            setError("");
          }}
          className="text-sm bg-slate-800 px-4 py-2 rounded-lg hover:bg-slate-700"
        >
          New Chat
        </button>
      </header>

      {/* Chat Area */}
      <section className="flex-1 w-full max-w-4xl mx-auto p-4 overflow-y-auto">

        {chat.length === 0 && (
          <div className="text-center mt-32">
            <h2 className="text-3xl font-bold mb-4">
              Hello! How can I help you?
            </h2>

            <p className="text-slate-400">
              Ask me anything. I'm here to help!
            </p>
          </div>
        )}

        <div className="space-y-6">
          {chat.map((item, index) => (
            <div
              key={index}
              className={`flex ${
                item.role === "user"
                  ? "justify-end"
                  : "justify-start"
              }`}
            >
              <div
                className={`max-w-[85%] rounded-2xl p-4 ${
                  item.role === "user"
                    ? "bg-blue-600"
                    : "bg-slate-800"
                }`}
              >
                <p className="text-xs font-semibold mb-2 opacity-70">
                  {item.role === "user" ? "You" : "AI Assistant"}
                </p>

                <div className="prose prose-invert max-w-none break-words prose-pre:overflow-x-auto prose-code:break-words">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {item.content || ""}
                  </ReactMarkdown>
                </div>
              </div>
            </div>
          ))}

          {loading && (
            <div className="text-blue-400 animate-pulse">
              AI is thinking...
            </div>
          )}
        </div>

        {error && (
          <div className="mt-4 bg-red-900/40 text-red-300 p-3 rounded-lg">
            {error}
          </div>
        )}
      </section>

      {/* Message Input */}
      <footer className="border-t border-slate-800 p-4">
        <div className="max-w-4xl mx-auto flex gap-3">

          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") sendMessage();
            }}
            placeholder="Type your message..."
            disabled={loading}
            className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 outline-none focus:border-blue-500"
          />

          <button
            onClick={sendMessage}
            disabled={loading || !message.trim()}
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-6 py-3 rounded-xl font-semibold"
          >
            Send
          </button>

        </div>

        <p className="text-center text-xs text-slate-500 mt-3">
          AI can make mistakes. Verify important information.
        </p>
      </footer>

    </main>
  );
}