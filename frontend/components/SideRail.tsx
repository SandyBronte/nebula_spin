"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

const items = [
  { href: "/", label: "Casino", icon: "🏛️" },
  { href: "/history", label: "History", icon: "📜" },
  { href: "/leaderboard", label: "Leaderboard", icon: "🏆" },
  { href: "/badges", label: "Badges", icon: "💎" },
];

export default function SideRail() {
  const pathname = usePathname();
  
  useEffect(() => {
    console.log("[SideRail] Current pathname:", pathname);
  }, [pathname]);

  return (
    <aside className="fixed left-3 top-3 bottom-3 z-50 flex flex-col gap-3 px-2 py-4 rounded-2xl border border-white/20" style={{
      background: "linear-gradient(135deg, rgba(20,40,60,0.85), rgba(10,20,40,0.9))",
      backdropFilter: "blur(10px)",
      boxShadow: "0 8px 32px rgba(0,0,0,0.4)"
    }}>
      {items.map((it) => {
        const active = pathname === it.href;
        return (
          <Link
            key={it.href}
            href={it.href}
            onClick={() => console.log("[SideRail] Clicked:", it.href)}
            className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl transition-all cursor-pointer ${
              active
                ? "bg-gradient-to-br from-cyan-500/30 to-purple-500/20 border-2 border-cyan-400/50 shadow-lg shadow-cyan-500/30"
                : "bg-white/5 hover:bg-white/15 border border-white/20 hover:border-white/40 hover:scale-110"
            }`}
            title={it.label}
            aria-label={it.label}
          >
            <span>{it.icon}</span>
          </Link>
        );
      })}
    </aside>
  );
}


