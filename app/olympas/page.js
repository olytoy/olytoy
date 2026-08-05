"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import BottomNav from "@/components/BottomNav";

const CHIPS = ["💡 Tech Tips", "🎨 Design Ideas", "📖 Explain something"];

export default function OlympasPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [messages, setMessages] = useState([
    { sender: "ai", text: "Hey — I'm Olympas. Ask me anything." },
  ]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) {
        router.push("/login");
        return;
      }
      setReady(true);
    });
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async (text) => {
    const messageText = text || input;
    if (!messageText.trim()) return;

    setMessages((prev) => [...prev, { sender: "user", text: messageText }]);
    setInput("");
    setThinking(true);

    const res = await fetch("/api/olympas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: messageText }),
    });
    const data = await res.json();

    setMessages((prev) => [...prev, { sender: "ai", text: data.reply }]);
    setThinking(false);
  };

  if (!ready) return null;

  return (
    <div className="flex flex-col h-screen pb-16">
      <div className="px-4 py-4 border-b border-neutral-900 sticky top-0 bg-black/90 backdrop-blur z-10">
        <h1 className="font-black text-lg bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
          Olympas AI
        </h1>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`max-w-[80%] p-3 rounded-2xl text-sm ${
              m.sender === "user"
                ? "bg-purple-600 ml-auto rounded-tr-sm"
                : "bg-neutral-900 border border-cyan-900/40 rounded-tl-sm"
            }`}
          >
            {m.text}
          </div>
        ))}
        {thinking && (
          <p className="text-xs text-neutral-500 italic">Olympas is thinking...</p>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="flex gap-2 px-4 pb-2 overflow-x-auto">
        {CHIPS.map((c) => (
          <button
            key={c}
            onClick={() => setInput(c)}
            className="text-xs bg-neutral-900 border border-neutral-800 px-3 py-1.5 rounded-full whitespace-nowrap"
          >
            {c}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        className="flex gap-2 p-3 border-t border-neutral-900"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask Olympas..."
          className="flex-1 bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-cyan-500"
        />
        <button type="submit" className="bg-gradient-to-r from-cyan-600 to-purple-600 px-4 rounded-xl font-bold text-sm">
          Send
        </button>
      </form>

      <BottomNav />
    </div>
  );
}
