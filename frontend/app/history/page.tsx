"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ethers } from "ethers";
import { NebulaSpinABI } from "@/abi/NebulaSpinABI";
import { NebulaSpinAddresses } from "@/abi/NebulaSpinAddresses";
import { useFhevm } from "@/fhevm/useFhevm";
import { decodeNumber } from "@/utils/symbols";
import { FhevmDecryptionSignature } from "@/fhevm/FhevmDecryptionSignature";

export default function HistoryPage() {
  const [provider, setProvider] = useState<ethers.Eip1193Provider | undefined>(undefined);
  const [signer, setSigner] = useState<ethers.JsonRpcSigner | undefined>(undefined);
  const [wallet, setWallet] = useState<string>("");
  const [chainId, setChainId] = useState<number | undefined>(undefined);

  const nebula = useMemo(() => {
    if (!chainId) return undefined;
    const entry = NebulaSpinAddresses[chainId.toString() as keyof typeof NebulaSpinAddresses];
    if (!entry || entry.address === ethers.ZeroAddress) return undefined;
    return entry.address as `0x${string}`;
  }, [chainId]);

  const { instance } = useFhevm({ provider, chainId, enabled: true });

  type HistoryItem = {
    id: number;
    resultCID: string;
    blockTime: number;
    decrypted?: [string, string, string];
  };
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [decLoadingId, setDecLoadingId] = useState<number | null>(null);
  const [message, setMessage] = useState<string>("");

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
    if (!provider) return alert("请先安装 MetaMask");
    const accs = (await provider.request({ method: "eth_requestAccounts" })) as string[];
    setWallet(accs[0]);
    const ep = new ethers.BrowserProvider(provider);
    const s = await ep.getSigner();
    setSigner(s);
  };

  const refresh = async () => {
    if (!nebula || !provider || !wallet) return;
    setLoading(true);
    try {
      const rp = new ethers.BrowserProvider(provider);
      const c = new ethers.Contract(nebula, NebulaSpinABI.abi, rp);
      // 查询玩家的 OutcomeRecorded 事件
      const filter = c.filters.OutcomeRecorded(null, wallet);
      const logs = await c.queryFilter(filter, 0, "latest");
      const detailed: HistoryItem[] = await Promise.all(
        logs.map(async (log) => {
          const anyLog = log as any;
          const id = Number(anyLog?.args?.id ?? 0);
          const resultCID = String(anyLog?.args?.resultCID ?? "");
          const blk = await rp.getBlock(log.blockNumber!);
          return { id, resultCID, blockTime: Number(blk?.timestamp ?? 0) };
        })
      );
      // 新到旧
      detailed.sort((a, b) => b.blockTime - a.blockTime);
      setItems(detailed);
    } catch (e) {
      console.error(e);
      setMessage(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nebula, wallet]);

  const decryptOne = async (id: number) => {
    if (!nebula || !instance || !signer) return;
    setDecLoadingId(id);
    setMessage("解密中，请在钱包中授权一次性签名...");
    try {
      const rp = signer.provider!;
      const contract = new ethers.Contract(nebula, NebulaSpinABI.abi, rp);
      const handle: string = await contract.getEncryptedOutcome(id);
      if (handle === ethers.ZeroHash) {
        setItems((prev) => prev.map((it) => (it.id === id ? { ...it, decrypted: ["-", "-", "-"] } : it)));
        setMessage("空句柄，视为 0");
        return;
      }
      const { publicKey, privateKey } = instance.generateKeypair();
      const sig = await FhevmDecryptionSignature.new(
        instance,
        [nebula],
        publicKey,
        privateKey,
        signer
      );
      if (!sig) {
        setMessage("无法生成解密签名");
        return;
      }
      const res = await instance.userDecrypt(
        [{ handle, contractAddress: nebula }],
        sig.privateKey,
        sig.publicKey,
        sig.signature,
        sig.contractAddresses,
        sig.userAddress,
        sig.startTimestamp,
        sig.durationDays
      );
      const n = Number(res[handle] as bigint | number);
      const triple = decodeNumber(n);
      setItems((prev) => prev.map((it) => (it.id === id ? { ...it, decrypted: triple } : it)));
      setMessage("解密成功");
    } catch (e) {
      console.error(e);
      setMessage(e instanceof Error ? e.message : String(e));
    } finally {
      setDecLoadingId(null);
    }
  };

  return (
    <main className="ml-20 md:ml-24 min-h-screen p-6 md:p-10">
      <div className="max-w-5xl mx-auto">
        <div className="glass-cosmic rounded-2xl p-8 border border-white/10 mb-6 hologram">
          <h1 className="text-4xl font-bold mb-4 neon-text">📜 历史记录</h1>
          <p className="text-white/70 text-lg">
            查询你的历史旋转记录，点击「解密结果」可查看中奖图标。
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

        <div className="glass-cosmic rounded-2xl border border-white/10">
          <div className="p-4 border-b border-white/10 flex items-center justify-between">
            <div className="text-white/70">共 {items.length} 条记录</div>
            <button onClick={refresh} className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10">
              刷新
            </button>
          </div>
          <ul className="divide-y divide-white/10">
            {loading ? (
              <li className="p-6 text-center text-white/60">加载中...</li>
            ) : items.length === 0 ? (
              <li className="p-6 text-center text-white/60">暂无记录</li>
            ) : (
              items.map((it) => (
                <li key={it.id} className="p-4 flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="text-sm text-white/50">Ticket #{it.id}</div>
                    <div className="text-xs text-white/40">
                      {new Date(it.blockTime * 1000).toLocaleString()} · CID: {it.resultCID.slice(0, 24)}...
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    {it.decrypted ? (
                      <div className="flex gap-2 text-2xl">
                        <span>{it.decrypted[0]}</span>
                        <span>{it.decrypted[1]}</span>
                        <span>{it.decrypted[2]}</span>
                      </div>
                    ) : (
                      <button
                        onClick={() => decryptOne(it.id)}
                        disabled={decLoadingId === it.id || !instance || !signer}
                        className="px-4 py-2 rounded-lg glass-cosmic border border-cosmic-cyan/30 hover:border-cosmic-cyan/60 disabled:opacity-40"
                      >
                        {decLoadingId === it.id ? "解密中..." : "解密结果"}
                      </button>
                    )}
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>

        <div className="mt-6">
          <Link
            href="/"
            className="inline-block px-6 py-3 rounded-xl glass-cosmic hover:bg-white/10 border border-cosmic-cyan/30 hover:border-cosmic-cyan/60 transition-all font-semibold"
          >
            ← 返回游戏
          </Link>
        </div>
      </div>
    </main>
  );
}


