"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/", label: "Feed", icon: "🎬" },
  { href: "/chat", label: "Chat", icon: "💬" },
  { href: "/olympas", label: "Olympas", icon: "✨" },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-black border-t border-neutral-800 flex justify-around py-3 z-50">
      {tabs.map((tab) => {
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`flex flex-col items-center text-xs gap-1 ${
              active ? "text-purple-500 font-bold" : "text-neutral-500"
            }`}
          >
            <span className="text-lg">{tab.icon}</span>
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
