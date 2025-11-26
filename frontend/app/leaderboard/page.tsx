"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ethers } from "ethers";
import { NebulaSpinABI } from "@/abi/NebulaSpinABI";
import { NebulaSpinAddresses } from "@/abi/NebulaSpinAddresses";

export default function LeaderboardPage() {
  const [provider, setProvider] = useState<ethers.Eip1193Provider | undefined>(undefined);
  const [chainId, setChainId] = useState<number | undefined>(undefined);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  type Row = { player: string; spins: number; lastTime: number };
  const [rows, setRows] = useState<Row[]>([]);

  const nebula = useMemo(() => {
    if (!chainId) return undefined;
    const entry = NebulaSpinAddresses[chainId.toString() as keyof typeof NebulaSpinAddresses];
    if (!entry || entry.address === ethers.ZeroAddress) return undefined;
    return entry.address as `0x${string}`;
  }, [chainId]);

  useEffect(() => {
    if (typeof window !== "undefined" && window.ethereum) {
      setProvider(window.ethereum);
    }
  }, []);

  useEffect(() => {
    const init = async () => {
      if (!provider) return;
      const id = await provider.request({ method: "eth_chainId" });
      setChainId(parseInt(id as string, 16));
    };
    init();
  }, [provider]);

  const refresh = async () => {
    if (!nebula || !provider) return;
    setLoading(true);
    setError("");
    try {
      const rp = new ethers.BrowserProvider(provider);
      const c = new ethers.Contract(nebula, NebulaSpinABI.abi, rp);
      const logs = await c.queryFilter(c.filters.OutcomeRecorded(), 0, "latest");
      const counts = new Map<string, Row>();
      for (const log of logs) {
        const anyLog = log as any;
        const addr = String(anyLog?.args?.player ?? ethers.ZeroAddress).toLowerCase();
        const blk = await rp.getBlock(log.blockNumber!);
        const ts = Number(blk?.timestamp ?? 0);
        const prev = counts.get(addr);
        if (prev) {
          prev.spins += 1;
          prev.lastTime = Math.max(prev.lastTime, ts);
        } else {
          counts.set(addr, { player: addr, spins: 1, lastTime: ts });
        }
      }
      const list = Array.from(counts.values())
        .sort((a, b) => (b.spins !== a.spins ? b.spins - a.spins : b.lastTime - a.lastTime))
        .slice(0, 50);
      setRows(list);
    } catch (e) {
      console.error(e);
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nebula]);

  return (
    <main className="ml-20 md:ml-24 min-h-screen p-6 md:p-10">
      <div className="max-w-5xl mx-auto">
        <div className="glass-cosmic rounded-2xl p-8 border border-white/10 mb-6 hologram">
          <h1 className="text-4xl font-bold mb-2 neon-text">🏆 活跃排行榜</h1>
          <p className="text-white/70">
            基于全网 OutcomeRecorded 事件的「旋转次数」排名（不解密分数，隐私友好）。
          </p>
          <div className="mt-4 flex items-center gap-3">
            <button onClick={refresh} className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10">
              刷新
            </button>
            {loading && <span className="text-white/60 text-sm">统计中...</span>}
            {error && <span className="text-red-400 text-sm">{error}</span>}
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl glass-cosmic border border-white/10">
          <table className="w-full text-left">
            <thead className="text-white/60 text-sm border-b border-white/10">
              <tr>
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">玩家地址</th>
                <th className="px-4 py-3">旋转次数</th>
                <th className="px-4 py-3">最近活跃</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-white/60">暂无数据</td>
                </tr>
              ) : (
                rows.map((r, idx) => (
                  <tr key={r.player} className="border-t border-white/10">
                    <td className="px-4 py-3">{idx + 1}</td>
                    <td className="px-4 py-3 font-mono">{r.player.slice(0, 6)}...{r.player.slice(-4)}</td>
                    <td className="px-4 py-3">{r.spins}</td>
                    <td className="px-4 py-3">{new Date(r.lastTime * 1000).toLocaleString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-6">
          <Link href="/" className="inline-block px-6 py-3 rounded-xl glass-cosmic hover:bg-white/10 border border-cosmic-cyan/30 hover:border-cosmic-cyan/60 transition-all font-semibold">
            ← 返回游戏
          </Link>
        </div>
      </div>
    </main>
  );
}


