"use client";

import { useEffect, useState } from "react";
import { ethers } from "ethers";
import { useFhevm } from "@/fhevm/useFhevm";
import { useNebulaSpin } from "@/hooks/useNebulaSpin";
import { randomTriple } from "@/utils/symbols";
import CosmicNavbar from "@/components/CosmicNavbar";
import NebulaReels from "@/components/NebulaReels";

declare global {
  interface Window {
    ethereum?: ethers.Eip1193Provider;
  }
}

export default function Home() {
  const [provider, setProvider] = useState<ethers.Eip1193Provider | undefined>(
    undefined
  );
  const [signer, setSigner] = useState<ethers.JsonRpcSigner | undefined>(
    undefined
  );
  const [chainId, setChainId] = useState<number | undefined>(undefined);
  const [walletAddress, setWalletAddress] = useState<string>("");

  const { instance, status } = useFhevm({
    provider,
    chainId,
    enabled: true,
  });

  const {
    canSpin,
    spin,
    decryptResult,
    decryptScore,
    canDecrypt,
    message,
    isSpinning,
    isDecrypting,
    latestTicketId,
    encryptedHandle,
    decryptedResult,
    isDeployed,
    clearScore,
  } = useNebulaSpin({
    instance,
    ethersSigner: signer,
    ethersReadonlyProvider: signer ? signer.provider : undefined,
    fhevmDecryptionSignatureStorage: {
      getItem: (key: string) => localStorage.getItem(key),
      setItem: (key: string, value: string) =>
        localStorage.setItem(key, value),
      removeItem: (key: string) => localStorage.removeItem(key),
    },
    chainId,
  });

  const [spinResult, setSpinResult] = useState<
    [string, string, string] | undefined
  >(undefined);

  useEffect(() => {
    if (typeof window !== "undefined" && window.ethereum) {
      setProvider(window.ethereum);
    }
  }, []);

  useEffect(() => {
    if (provider) {
      const getChainId = async () => {
        const id = await provider.request({ method: "eth_chainId" });
        setChainId(parseInt(id as string, 16));
      };
      getChainId();

      const tryRestore = async () => {
        try {
          const accs = (await provider.request({
            method: "eth_accounts",
          })) as string[];
          if (accs && accs.length > 0) {
            setWalletAddress(accs[0]);
            const ethersProvider = new ethers.BrowserProvider(provider);
            const s = await ethersProvider.getSigner();
            setSigner(s);
          }
        } catch {}
      };
      tryRestore();

      (provider as any).on("chainChanged", (id: unknown) => {
        setChainId(parseInt(id as string, 16));
        window.location.reload();
      });
    }
  }, [provider]);

  const connectWallet = async () => {
    if (!provider) {
      alert("请安装 MetaMask");
      return;
    }
    try {
      const accounts = (await provider.request({
        method: "eth_requestAccounts",
      })) as string[];
      if (accounts.length > 0) {
        setWalletAddress(accounts[0]);
        const ethersProvider = new ethers.BrowserProvider(provider);
        const ethersSigner = await ethersProvider.getSigner();
        setSigner(ethersSigner);
      }
    } catch (err) {
      console.error("连接钱包失败:", err);
    }
  };

  const handleSpin = async () => {
    if (!canSpin) return;
    const result = randomTriple();
    setSpinResult(result);
    await spin(result);
  };

  return (
    <>
      <CosmicNavbar
        walletAddress={walletAddress}
        chainId={chainId}
        score={clearScore !== undefined ? Number(clearScore) : undefined}
        onConnect={connectWallet}
        onDecryptScore={decryptScore}
      />

      {/* 主内容区（左侧留出侧边栏空间） */}
      <main className="ml-20 md:ml-24 min-h-screen p-6 md:p-12">
        <div className="max-w-7xl mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-3 glass-cosmic px-6 py-3 rounded-full mb-8">
              <div className="w-2 h-2 rounded-full bg-cosmic-cyan animate-pulse" />
              <span className="text-xs tracking-wider text-cosmic-cyan/80 uppercase">
                {chainId === 31337 ? "Local · Mock Mode" : "Sepolia · Relayer"}
              </span>
            </div>

            <h1 className="text-6xl md:text-8xl font-black mb-4 neon-text tracking-tight">
              NEBULA SPIN
            </h1>
            <p className="text-lg text-white/60 max-w-xl mx-auto">
              量子随机性驱动 · 全息投影界面 · 星际级加密存证
            </p>

            {!walletAddress && (
              <div className="glass-cosmic rounded-3xl p-10 max-w-md mx-auto mt-12 hologram">
                <p className="text-white/60 mb-6">初始化量子连接</p>
                <button
                  onClick={connectWallet}
                  className="w-full px-8 py-4 bg-gradient-to-r from-cosmic-cyan via-cosmic-blue to-cosmic-purple rounded-xl font-bold text-lg hover:scale-105 transition-all shadow-[0_0_30px_rgba(0,255,200,0.4)]"
                >
                  ⚡ 启动钱包连接
                </button>
              </div>
            )}
          </div>

          {walletAddress && (
            <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-8">
              {/* 左侧：转盘区 */}
              <div className="space-y-6">
                <NebulaReels spinning={isSpinning} result={spinResult} />

                {/* 控制面板 */}
                <div className="flex justify-center gap-4">
                  <button
                    onClick={handleSpin}
                    disabled={!canSpin || isSpinning}
                    className="group relative px-12 py-5 rounded-2xl bg-gradient-to-r from-cosmic-cyan to-cosmic-purple font-bold text-xl disabled:opacity-40 disabled:cursor-not-allowed transition-all overflow-hidden"
                  >
                    {/* 能量波 */}
                    <div
                      className={`absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent ${
                        isSpinning ? "data-stream" : ""
                      }`}
                    />
                    <span className="relative z-10">
                      {isSpinning ? "⚡ 量子计算中..." : "🚀 启动旋转"}
                    </span>
                  </button>

                  <button
                    onClick={decryptResult}
                    disabled={!canDecrypt || isDecrypting}
                    className="px-8 py-5 rounded-2xl glass-cosmic border border-cosmic-cyan/30 font-bold disabled:opacity-40 disabled:cursor-not-allowed hover:border-cosmic-cyan/60 transition-all"
                  >
                    {isDecrypting ? "🔓 解密中..." : "🔐 解密结果"}
                  </button>
                </div>

                {/* 解密结果展示 */}
                {decryptedResult && (
                  <div className="glass-cosmic rounded-2xl p-6 border border-cosmic-cyan/20 hologram">
                    <h3 className="text-sm text-cosmic-cyan/80 mb-4 tracking-wider uppercase">
                      解密明文
                    </h3>
                    <div className="grid grid-cols-3 gap-4">
                      {decryptedResult.map((val, i) => (
                        <div
                          key={i}
                          className="aspect-square rounded-xl bg-gradient-to-br from-cosmic-cyan/20 to-cosmic-purple/10 border border-cosmic-cyan/30 flex items-center justify-center text-5xl card-3d"
                        >
                          {val}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* 右侧：数据面板 */}
              <div className="space-y-6">
                {/* 系统状态 */}
                <div className="glass-cosmic rounded-2xl p-6 border border-white/10 particle-effect">
                  <h3 className="text-sm text-cosmic-cyan/80 mb-4 tracking-wider uppercase flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-cosmic-cyan animate-pulse" />
                    系统状态
                  </h3>
                  <div className="space-y-4">
                    <StatusRow
                      label="合约"
                      value={
                        isDeployed
                          ? "✓ 在线"
                          : isDeployed === false
                          ? "✗ 离线"
                          : "检测中"
                      }
                      status={isDeployed ? "success" : "error"}
                    />
                    <StatusRow
                      label="FHEVM"
                      value={status}
                      status={status === "ready" ? "success" : "pending"}
                    />
                    <StatusRow
                      label="链网络"
                      value={chainId === 31337 ? "Local" : "Sepolia"}
                      status="info"
                    />
                  </div>
                </div>

                {/* 票据信息 */}
                <div className="glass-cosmic rounded-2xl p-6 border border-white/10">
                  <h3 className="text-sm text-cosmic-cyan/80 mb-4 tracking-wider uppercase">
                    当前票据
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs text-white/50 mb-1">Ticket ID</p>
                      <p className="text-2xl font-bold text-cosmic-cyan">
                        #{latestTicketId || "—"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-white/50 mb-1">
                        Encrypted Handle
                      </p>
                      <p className="text-xs font-mono text-white/60 break-all">
                        {encryptedHandle
                          ? `${encryptedHandle.slice(0, 20)}...`
                          : "—"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* 累计分数 */}
                <div className="glass-cosmic rounded-2xl p-6 border border-cosmic-purple/30 hologram">
                  <h3 className="text-sm text-cosmic-purple/80 mb-4 tracking-wider uppercase">
                    累计评分
                  </h3>
                  <div className="text-center">
                    <div className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cosmic-cyan to-cosmic-purple mb-3">
                      {clearScore !== undefined ? String(clearScore) : "—"}
                    </div>
                    <button
                      onClick={decryptScore}
                      className="px-6 py-2 rounded-lg bg-cosmic-purple/10 border border-cosmic-purple/30 text-sm font-semibold hover:bg-cosmic-purple/20 transition-all"
                    >
                      🔓 解密查看
                    </button>
                  </div>
                </div>

                {/* 消息通知 */}
                {message && (
                  <div className="glass-cosmic rounded-xl p-4 border border-cosmic-cyan/20 text-sm text-white/80 text-center">
                    {message}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  );
}

function StatusRow(props: {
  label: string;
  value: string;
  status: "success" | "error" | "pending" | "info";
}) {
  const { label, value, status } = props;
  const colors = {
    success: "text-cosmic-cyan",
    error: "text-red-400",
    pending: "text-yellow-400",
    info: "text-cosmic-purple",
  };
  return (
    <div className="flex justify-between items-center">
      <span className="text-xs text-white/50 uppercase tracking-wide">
        {label}
      </span>
      <span className={`text-sm font-semibold ${colors[status]}`}>
        {value}
      </span>
    </div>
  );
}
