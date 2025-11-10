"use client";

export default function CosmicNavbar(props: {
  walletAddress?: string;
  chainId?: number;
  score?: number;
  onConnect?: () => void;
  onDecryptScore?: () => void;
}) {
  const { walletAddress, chainId, score, onConnect, onDecryptScore } = props;

  return (
    <div className="fixed left-0 top-0 bottom-0 w-20 md:w-24 glass-cosmic border-r border-white/10 flex flex-col items-center py-6 z-50">
      {/* Logo */}
      <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-cosmic-cyan to-cosmic-purple flex items-center justify-center text-3xl mb-8 hologram">
        🌀
      </div>

      {/* Navigation Icons */}
      <div className="flex-1 flex flex-col gap-6">
        <NavIcon icon="🎰" label="游戏" active />
        <NavIcon icon="📜" label="历史" />
        <NavIcon icon="🏆" label="排行" />
        <NavIcon icon="💎" label="徽章" />
      </div>

      {/* Wallet & Score */}
      <div className="flex flex-col items-center gap-4">
        {score !== undefined && (
          <button
            onClick={onDecryptScore}
            className="w-14 h-14 rounded-xl bg-cosmic-cyan/10 border border-cosmic-cyan/30 flex flex-col items-center justify-center hover:bg-cosmic-cyan/20 transition-all"
          >
            <span className="text-xs text-cosmic-cyan/80">分数</span>
            <span className="text-sm font-bold text-cosmic-cyan">{score}</span>
          </button>
        )}

        {walletAddress ? (
          <div className="w-14 h-14 rounded-xl bg-cosmic-purple/20 border border-cosmic-purple/40 flex items-center justify-center text-xs font-mono">
            {walletAddress.slice(2, 4)}
            <br />
            {walletAddress.slice(-2)}
          </div>
        ) : (
          <button
            onClick={onConnect}
            className="w-14 h-14 rounded-xl bg-gradient-to-br from-cosmic-cyan to-cosmic-purple flex items-center justify-center text-2xl hover:scale-110 transition-transform"
          >
            🔗
          </button>
        )}

        {chainId && (
          <div className="text-[10px] text-cosmic-cyan/60 text-center">
            {chainId}
          </div>
        )}
      </div>
    </div>
  );
}

function NavIcon(props: { icon: string; label: string; active?: boolean }) {
  const { icon, label, active } = props;
  return (
    <div
      className={`w-14 h-14 rounded-xl flex items-center justify-center text-2xl cursor-pointer transition-all group ${
        active
          ? "bg-cosmic-cyan/20 border-2 border-cosmic-cyan/50 shadow-[0_0_20px_rgba(0,255,200,0.4)]"
          : "bg-white/5 border border-white/10 hover:bg-cosmic-cyan/10 hover:border-cosmic-cyan/30"
      }`}
      title={label}
    >
      <span className={active ? "scale-110" : "group-hover:scale-110 transition-transform"}>
        {icon}
      </span>
    </div>
  );
}


