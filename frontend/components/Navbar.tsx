"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Navbar(props: {
  walletAddress?: string;
  chainId?: number;
  onConnect?: () => void;
}) {
  const { walletAddress, chainId, onConnect } = props;
  const pathname = usePathname();

  const navItems = [
    { href: "/", label: "Aurora", icon: "✨" },
  ];

  const isActive = (path: string) => pathname === path;

  return (
    <nav className="sticky top-0 z-50">
      <div className="mx-auto px-4 py-4">
        <div className="glass-aurora rounded-2xl px-4 md:px-6 h-16 md:h-18 flex items-center justify-between border border-white/10 shadow-aurora">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl aurora-ring flex items-center justify-center text-2xl group-hover:scale-110 transition-transform shadow-aurora">
              ✨
            </div>
            <span className="text-xl md:text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-aurora-cyan via-aurora-pink to-aurora-purple hidden sm:block">
              Aurora Reels
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`px-4 py-2 rounded-xl font-semibold transition-all ${
                  isActive(item.href)
                    ? "bg-gradient-to-r from-aurora-cyan to-aurora-purple text-black"
                    : "text-white/70 hover:text-white hover:bg-white/5"
                }`}
              >
                <span className="hidden lg:inline">{item.label}</span>
                <span className="lg:hidden text-xl">{item.icon}</span>
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-3">
            {walletAddress ? (
              <div className="flex items-center gap-2">
                <div className="hidden sm:block px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-sm">
                  <span className="text-white/60">Chain: </span>
                  <span className="font-semibold text-aurora-cyan">
                    {chainId}
                  </span>
                </div>
                <div className="px-4 py-2 rounded-xl bg-gradient-to-r from-aurora-cyan/20 to-aurora-purple/20 border border-white/10 font-mono text-sm">
                  {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
                </div>
              </div>
            ) : (
              <button
                onClick={onConnect}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-aurora-cyan to-aurora-purple font-semibold hover:scale-105 transition-transform shadow-lg"
              >
                连接钱包
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}



