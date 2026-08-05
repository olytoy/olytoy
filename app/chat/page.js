"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import BottomNav from "@/components/BottomNav";

export default function ChatPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) {
        router.push("/login");
        return;
      }
      setUser(data.user);
      loadMessages();
    });

    const channel = supabase
      .channel("public:messages")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages" },
        (payload) => {
          setMessages((prev) => [...prev, payload.new]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const loadMessages = async () => {
    const { data } = await supabase
      .from("messages")
      .select("*")
      .order("created_at", { ascending: true })
      .limit(100);
    setMessages(data || []);
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    await supabase.from("messages").insert({
      user_id: user.id,
      sender_email: user.email,
      content: text,
    });
    setText("");
  };

  if (!user) return null;

  return (
    <div className="flex flex-col h-screen pb-16">
      <div className="px-4 py-4 border-b border-neutral-900 sticky top-0 bg-black/90 backdrop-blur z-10">
        <h1 className="font-black text-lg">Chat</h1>
        <p className="text-xs text-neutral-500">Public room — everyone signed in can see this</p>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`max-w-[75%] p-3 rounded-2xl text-sm ${
              m.user_id === user.id
                ? "bg-purple-600 ml-auto rounded-tr-sm"
                : "bg-neutral-900 rounded-tl-sm"
            }`}
          >
            {m.user_id !== user.id && (
              <p className="text-[10px] text-neutral-400 mb-1">{m.sender_email}</p>
            )}
            {m.content}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={sendMessage} className="flex gap-2 p-3 border-t border-neutral-900">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-purple-500"
        />
        <button type="submit" className="bg-purple-600 px-4 rounded-xl font-bold text-sm">
          Send
        </button>
      </form>

      <BottomNav />
    </div>
  );
}
