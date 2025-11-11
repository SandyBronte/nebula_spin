"use client";

import React, { useEffect, useState } from "react";

const symbols = ["🪐", "🌌", "✨", "🚀", "💫", "🌠", "🔮", "⚡"];

export function randomTriple(): [string, string, string] {
  const r = () => symbols[Math.floor(Math.random() * symbols.length)];
  return [r(), r(), r()];
}

export default function NebulaReels(props: {
  spinning: boolean;
  result?: [string, string, string];
}) {
  const { spinning, result } = props;
  const [mounted, setMounted] = useState(false);
  const [reels, setReels] = useState<[string, string, string]>(["✨", "✨", "✨"]);
  const [glowIntensity, setGlowIntensity] = useState(0);

  useEffect(() => {
    setMounted(true);
    setReels(randomTriple());
  }, []);

  useEffect(() => {
    if (spinning) {
      // 旋转时提高发光强度
      setGlowIntensity(100);
      const interval = setInterval(() => {
        setReels(randomTriple());
      }, 150);
      return () => clearInterval(interval);
    } else {
      setGlowIntensity(0);
      if (result) {
        setTimeout(() => setReels(result), 100);
      }
    }
  }, [spinning, result]);

  if (!mounted) {
    return (
      <div className="hologram quantum-ripple rounded-3xl p-10 max-w-[800px] mx-auto">
        <div className="grid grid-cols-3 gap-8">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="aspect-square rounded-2xl bg-gradient-to-br from-cosmic-navy/80 to-cosmic-slate/60 flex items-center justify-center text-8xl border-2 border-cosmic-cyan/30"
            >
              ✨
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="relative max-w-[800px] mx-auto">
      {/* 背景能量场 */}
      <div
        className="absolute inset-0 blur-3xl opacity-40 pointer-events-none"
        style={{
          background: `radial-gradient(circle, rgba(0, 255, 200, ${
            glowIntensity / 200
          }), transparent 70%)`,
        }}
      />

      {/* 主容器 */}
      <div className="hologram quantum-ripple rounded-3xl p-10 border-2 border-cosmic-cyan/20 relative energy-border">
        {/* 顶部能量指示器 */}
        <div className="absolute top-0 left-0 right-0 h-1 overflow-hidden">
          <div
            className={`h-full bg-gradient-to-r from-transparent via-cosmic-cyan to-transparent transition-all duration-500 ${
              spinning ? "animate-pulse" : ""
            }`}
            style={{
              width: spinning ? "100%" : "0%",
              boxShadow: "0 0 20px rgba(0, 255, 200, 0.8)",
            }}
          />
        </div>

        {/* 转盘网格 */}
        <div className="grid grid-cols-3 gap-8 relative z-10">
          {reels.map((symbol, i) => (
            <div
              key={i}
              className={`card-3d aspect-square rounded-2xl bg-gradient-to-br from-cosmic-navy/80 to-cosmic-slate/60 flex items-center justify-center text-8xl border-2 transition-all duration-300 ${
                spinning
                  ? "border-cosmic-cyan shadow-[0_0_30px_rgba(0,255,200,0.5)] scale-105"
                  : "border-cosmic-cyan/30 shadow-[0_0_15px_rgba(0,255,200,0.2)]"
              }`}
              style={{
                animation: spinning
                  ? `spin-slow ${2 + i * 0.3}s linear infinite`
                  : "none",
                transform: spinning
                  ? `perspective(1000px) rotateY(${i * 120}deg)`
                  : "perspective(1000px) rotateY(0deg)",
              }}
            >
              {/* 内部光晕 */}
              <div
                className={`absolute inset-0 rounded-2xl bg-gradient-to-t from-cosmic-cyan/10 to-transparent transition-opacity ${
                  spinning ? "opacity-100" : "opacity-40"
                }`}
              />
              
              {/* 符号 */}
              <span
                className={`relative z-10 transition-all duration-300 ${
                  spinning ? "blur-sm scale-90" : "blur-0 scale-100"
                }`}
                style={{
                  filter: spinning
                    ? "drop-shadow(0 0 20px rgba(0, 255, 200, 0.8))"
                    : "drop-shadow(0 0 8px rgba(0, 255, 200, 0.4))",
                }}
              >
                {symbol}
              </span>

              {/* 扫描线 */}
              {spinning && (
                <div
                  className="absolute inset-0 rounded-2xl pointer-events-none"
                  style={{
                    background:
                      "repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0, 255, 200, 0.1) 3px, rgba(0, 255, 200, 0.1) 6px)",
                    animation: "scanline 1s linear infinite",
                  }}
                />
              )}
            </div>
          ))}
        </div>

        {/* 底部能量脉冲环 */}
        <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className={`w-3 h-3 rounded-full ${
                spinning
                  ? "bg-cosmic-cyan shadow-[0_0_10px_rgba(0,255,200,0.8)]"
                  : "bg-cosmic-cyan/30"
              }`}
              style={{
                animation: spinning
                  ? `pulse 1s ease-in-out ${i * 0.2}s infinite`
                  : "none",
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}


