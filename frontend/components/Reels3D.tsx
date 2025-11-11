"use client";

import React, { useEffect, useMemo, useState } from "react";

export default function Reels3D(props: {
  spinning: boolean;
  result?: [string, string, string];
}) {
  const { spinning, result } = props;
  const [symbols, setSymbols] = useState<[string, string, string]>(["🪐", "🌌", "✨"]);

  useEffect(() => {
    if (!spinning && result) {
      setTimeout(() => setSymbols(result), 2200);
    }
  }, [spinning, result]);

  const bg = useMemo(
    () =>
      "linear-gradient(180deg, rgba(124,58,237,0.15), rgba(0,229,255,0.12))",
    []
  );

  return (
    <div className="relative w-full max-w-[720px] mx-auto">
      <div
        className="rounded-3xl p-8 border border-white/10 glass-aurora relative overflow-hidden"
        style={{ boxShadow: "inset 0 2px 0 rgba(255,255,255,0.2), 0 30px 80px rgba(0,0,0,0.5)" }}
      >
        <div
          className="rounded-2xl overflow-hidden border border-white/20 mb-6"
          style={{ background: bg }}
        >
          <div className="grid grid-cols-3 gap-6 p-8 bg-gradient-to-br from-black/30 to-transparent">
            {symbols.map((s, i) => (
              <div
                key={i}
                className={`aspect-square rounded-2xl bg-black/50 flex items-center justify-center text-7xl border border-white/10 transform-gpu ${
                  spinning ? "animate-pulse" : ""
                }`}
                style={{
                  perspective: 1000,
                  transform:
                    spinning
                      ? `translateZ(0) rotateX(${(i + 1) * 10}deg)`
                      : `translateZ(0) rotateX(0deg)`,
                }}
              >
                <span className="drop-shadow-[0_0_12px_rgba(124,58,237,0.7)]">{s}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-aurora-cyan via-aurora-pink to-aurora-purple" />
        <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-aurora-purple via-aurora-pink to-aurora-cyan" />
      </div>
    </div>
  );
}



