"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ethers } from "ethers";
import { NebulaSpinABI } from "@/abi/NebulaSpinABI";
import { NebulaSpinAddresses } from "@/abi/NebulaSpinAddresses";
import { useFhevm } from "@/fhevm/useFhevm";
import { useNebulaSpin } from "@/hooks/useNebulaSpin";

export default function BadgesPage() {
  const [provider, setProvider] = useState<ethers.Eip1193Provider | undefined>(undefined);
  const [signer, setSigner] = useState<ethers.JsonRpcSigner | undefined>(undefined);
  const [wallet, setWallet] = useState<string>("");
  const [chainId, setChainId] = useState<number | undefined>(undefined);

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
      const accs = (await provider.request({ method: "eth_accounts" })) as string[];
      if (accs?.length) {
        setWallet(accs[0]);
        const ep = new ethers.BrowserProvider(provider);
        const s = await ep.getSigner();
        setSigner(s);
      }
    };
    init();
  }, [provider]);

  const connect = async () => {
    if (!provider) return alert("请安装 MetaMask");
    const accs = (await provider.request({ method: "eth_requestAccounts" })) as string[];
    setWallet(accs[0]);
    const ep = new ethers.BrowserProvider(provider);
    const s = await ep.getSigner();
    setSigner(s);
  };

  const { instance, status } = useFhevm({ provider, chainId, enabled: true });
  const nebulaAddress = useMemo(() => {
    if (!chainId) return undefined;
    const entry = NebulaSpinAddresses[chainId.toString() as keyof typeof NebulaSpinAddresses];
    if (!entry || entry.address === ethers.ZeroAddress) return undefined;
    return entry.address as `0x${string}`;
  }, [chainId]);

  const { scoreHandle, clearScore, decryptScore } = useNebulaSpin({
    instance,
    ethersSigner: signer,
    ethersReadonlyProvider: signer ? signer.provider : undefined,
    fhevmDecryptionSignatureStorage: {
      getItem: (k: string) => localStorage.getItem(k),
      setItem: (k: string, v: string) => localStorage.setItem(k, v),
      removeItem: (k: string) => localStorage.removeItem(k),
    },
    chainId,
  });

  type Badge = { id: number; cost: number; exists: boolean; redeemed: boolean; claiming?: boolean };
  const [badges, setBadges] = useState<Badge[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [message, setMessage] = useState<string>("");
  const numericScore = useMemo(() => (clearScore !== undefined ? Number(clearScore) : undefined), [clearScore]);

  const refreshBadges = async () => {
    if (!nebulaAddress || !signer) return;
    setLoading(true);
    try {
      const rp = signer.provider!;
      const c = new ethers.Contract(nebulaAddress, NebulaSpinABI.abi, rp);
      const ids = [1, 2, 3, 4];
      const list: Badge[] = [];
      for (const id of ids) {
        const [cost, exists] = await c.getBadgeDetails(id);
        let redeemed = false;
        if (wallet) redeemed = await c.isBadgeRedeemed(wallet, id);
        list.push({ id, cost: Number(cost), exists: Boolean(exists), redeemed });
      }
      setBadges(list.filter((b) => b.exists));
    } catch (e) {
      console.error(e);
      setMessage(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshBadges();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nebulaAddress, wallet]);

  const claim = async (id: number) => {
    if (!nebulaAddress || !signer) return;
    setBadges((prev) => prev.map((b) => (b.id === id ? { ...b, claiming: true } : b)));
    setMessage("发送交易中...");
    try {
      const c = new ethers.Contract(nebulaAddress, NebulaSpinABI.abi, signer);
      const tx = await c.claimBadge(id);
      await tx.wait();
      setMessage("领取成功");
      await refreshBadges();
      await decryptScore();
    } catch (e) {
      console.error(e);
      setMessage(e instanceof Error ? e.message : String(e));
    } finally {
      setBadges((prev) => prev.map((b) => (b.id === id ? { ...b, claiming: false } : b)));
    }
  };

  return (
    <main className="ml-20 md:ml-24 min-h-screen p-6 md:p-10">
      <div className="max-w-5xl mx-auto">
        <div className="glass-cosmic rounded-2xl p-8 border border-white/10 mb-6 hologram">
          <h1 className="text-4xl font-bold mb-2 neon-text">💎 徽章中心</h1>
          <p className="text-white/70">
            使用加密积分兑换徽章。FHEVM 保持你的积分隐私，只有你能解密查看。
          </p>
          {!wallet && (
            <button onClick={connect} className="mt-4 px-5 py-2 rounded-lg bg-cosmic-purple/20 border border-cosmic-purple/40 hover:bg-cosmic-purple/30 transition">
              连接钱包
            </button>
          )}
        </div>

        {message && (
          <div className="glass-cosmic rounded-xl p-4 mb-4 border border-cosmic-cyan/20 text-sm">{message}</div>
        )}

        <div className="grid md:grid-cols-2 gap-6">
          <div className="glass-cosmic rounded-2xl p-6 border border-white/10">
            <h3 className="text-sm text-cosmic-cyan/80 mb-3 tracking-wider uppercase">我的积分</h3>
            <div className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cosmic-cyan to-cosmic-purple mb-3">
              {clearScore !== undefined ? String(clearScore) : "—"}
            </div>
            <div className="flex items-center gap-3">
              <button onClick={decryptScore} disabled={!instance || status !== "ready"} className="px-4 py-2 rounded-lg glass-cosmic border border-cosmic-cyan/30 hover:border-cosmic-cyan/60 disabled:opacity-40">
                解密刷新
              </button>
              <span className="text-xs text-white/50">句柄: {scoreHandle ? `${String(scoreHandle).slice(0, 10)}...` : "—"}</span>
            </div>
          </div>

          <div className="glass-cosmic rounded-2xl p-6 border border-white/10">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm text-cosmic-cyan/80 tracking-wider uppercase">可兑换徽章</h3>
              <button onClick={refreshBadges} className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-sm">
                刷新
              </button>
            </div>
            {loading ? (
              <div className="text-white/60">加载中...</div>
            ) : badges.length === 0 ? (
              <div className="text-white/60">暂无可用徽章</div>
            ) : (
              <ul className="space-y-3">
                {badges.map((b) => (
                  <li key={b.id} className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10">
                    <div>
                      <div className="font-semibold">徽章 #{b.id}</div>
                      <div className="text-sm text-white/60">消耗 {b.cost} 分</div>
                    </div>
                    <div>
                      {b.redeemed ? (
                        <span className="text-cosmic-cyan font-semibold">已领取</span>
                      ) : (
                        <button
                          onClick={() => claim(b.id)}
                          disabled={
                            !signer ||
                            b.claiming ||
                            numericScore === undefined ||
                            numericScore < b.cost
                          }
                          className="px-4 py-2 rounded-lg bg-gradient-to-r from-cosmic-cyan to-cosmic-purple font-semibold disabled:opacity-40"
                        >
                          {b.claiming
                            ? "领取中..."
                            : numericScore === undefined
                            ? "解密后可领"
                            : numericScore < b.cost
                            ? "积分不足"
                            : "领取"}
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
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


