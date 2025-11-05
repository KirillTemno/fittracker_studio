"use client";

import { useFhevm } from "@/fhevm/useFhevm";
import { useInMemoryStorage } from "@/hooks/useInMemoryStorage";
import { useMetaMaskEthersSigner } from "@/hooks/metamask/useMetaMaskEthersSigner";
import { useFitScore } from "@/hooks/useFitScore";
import { useWorkoutLogStats } from "@/hooks/useWorkoutLogStats";
import { useWorkoutLogList } from "@/hooks/useWorkoutLogList";
import { useAchievementHub } from "@/hooks/useAchievementHub";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Plus, List, Shield, Wifi, Zap } from "lucide-react";
import { IntensitySelector } from "@/components/IntensitySelector";
import { StatsPanel } from "@/components/StatsPanel";
import { WorkoutStatsPanel } from "@/components/WorkoutStatsPanel";
import { TrendVisualization } from "@/components/TrendVisualization";
import { AchievementPanel } from "@/components/AchievementPanel";

export default function Home() {
  const router = useRouter();
  const { storage: fhevmDecryptionSignatureStorage } = useInMemoryStorage();

  const {
    provider,
    chainId,
    accounts,
    isConnected,
    connect,
    ethersSigner,
    ethersReadonlyProvider,
    sameChain,
    sameSigner,
    initialMockChains,
  } = useMetaMaskEthersSigner();

  const {
    instance: fhevmInstance,
    status: fhevmStatus,
  } = useFhevm({
    provider,
    chainId,
    initialMockChains,
    enabled: true,
  });

  const fitScore = useFitScore({
    instance: fhevmInstance ?? null,
    fhevmDecryptionSignatureStorage,
    eip1193Provider: provider ?? null,
    chainId,
    ethersSigner,
    ethersReadonlyProvider: ethersReadonlyProvider ?? null,
    sameChain: sameChain.current?.(chainId) ?? false,
    sameSigner: sameSigner.current?.(ethersSigner) ?? false,
  });

  const workoutStats = useWorkoutLogStats({
    chainId,
    ethersSigner,
    ethersReadonlyProvider: ethersReadonlyProvider ?? null,
    sameChain: sameChain.current?.(chainId) ?? false,
    sameSigner: sameSigner.current?.(ethersSigner) ?? false,
  });

  const workoutList = useWorkoutLogList({
    instance: fhevmInstance ?? null,
    fhevmDecryptionSignatureStorage,
    chainId,
    ethersSigner,
    ethersReadonlyProvider: ethersReadonlyProvider ?? null,
    sameChain: sameChain.current?.(chainId) ?? false,
    sameSigner: sameSigner.current?.(ethersSigner) ?? false,
  });

  const achievementHub = useAchievementHub({
    chainId,
    ethersSigner,
    ethersReadonlyProvider: ethersReadonlyProvider ?? null,
    sameChain: sameChain.current?.(chainId) ?? false,
    sameSigner: sameSigner.current?.(ethersSigner) ?? false,
  });

  if (!isConnected) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-xl w-full rounded-[32px] bg-white/80 backdrop-blur-xl border border-border/70 card-glow px-10 py-12"
        >
          <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-gradient-to-r from-[#00bfa6]/10 to-[#7ad7ff]/20 text-sm font-medium text-[#11646d]">
            <Shield className="h-4 w-4" /> 隐私优先的健身日志
          </div>
          <h1 className="text-4xl font-bold text-[#1f2a52] mt-8">
            欢迎来到 <span className="text-[#00bfa6]">FitTracker Studio</span>
          </h1>
          <p className="text-base text-[#55608f] leading-relaxed mt-4">
            记录训练、追踪趋势，并以 FHEVM 全同态加密技术保护你的每一份努力。
          </p>
          <Button
            onClick={connect}
            size="lg"
            className="button-gradient w-full h-14 rounded-xl text-base font-semibold mt-10"
          >
            🦊 连接 MetaMask 开始使用
          </Button>
          <div className="mt-6 grid grid-cols-2 gap-4 text-xs text-[#7b84ab]">
            <div className="rounded-2xl bg-[#f1f5ff] px-4 py-3">
              <p className="font-semibold text-[#445083]">全链端加密</p>
              <p>评分、训练数据仅自己可见</p>
            </div>
            <div className="rounded-2xl bg-[#fff4f8] px-4 py-3">
              <p className="font-semibold text-[#824158]">轻量体验</p>
              <p>无需复杂配置，快速上手</p>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  if (fitScore.isDeployed === false) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-lg w-full rounded-[28px] bg-white shadow-xl border border-dashed border-[#ff9f84]/60 px-10 py-12 text-center"
        >
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#fff0ea]"><Zap className="h-8 w-8 text-[#ff7a50]" /></div>
          <h2 className="text-2xl font-bold text-[#1f2a52] mt-6">当前网络未检测到 FitTracker 合约</h2>
          <p className="text-sm text-[#586093] mt-3">
            chainId: {chainId}. 请切换到已部署网络或重新部署合约后刷新页面。
          </p>
        </motion.div>
      </div>
    );
  }

  const networkLabel =
    chainId === 31337
      ? "本地开发网络"
      : chainId === 11155111
      ? "Sepolia 测试网"
      : `当前网络 ${chainId}`;

  return (
    <div className="min-h-screen pb-16">
      <header className="pastel-header sticky top-0 z-40">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4 px-6 py-5">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-[#ffb86b] via-[#ff6f91] to-[#7ad7ff] flex items-center justify-center text-2xl">
              🧭
            </div>
            <div>
              <p className="text-lg font-semibold text-[#1f2a52]">FitTracker Studio</p>
              <p className="text-xs text-[#7b84ab]">Encrypted Wellness Dashboard</p>
            </div>
          </div>
          <div className="flex items-center flex-wrap gap-3">
            <div className="flex items-center gap-2 rounded-full bg-white/70 px-4 py-2 text-xs text-[#536087] border border-border/60 shadow-sm">
              <Wifi className={`h-4 w-4 ${fhevmStatus === "ready" ? "text-[#00bfa6]" : "text-[#ff7a50]"}`} />
              <span>{fhevmStatus === "ready" ? "FHEVM 就绪" : fhevmStatus === "loading" ? "FHEVM 加载中" : "FHEVM 未就绪"}</span>
            </div>
            <div className="rounded-full bg-white/70 px-4 py-2 text-xs border border-border/60 shadow-sm text-[#445083]">
              {networkLabel}
            </div>
            <div className="rounded-full bg-[#f4f7ff] px-4 py-2 text-xs text-[#445083] border border-border/60">
              {accounts?.[0]?.slice(0, 6)}...{accounts?.[0]?.slice(-4)}
            </div>
            <Button
              onClick={() => router.push("/workouts")}
              variant="outline"
              className="rounded-full border-[#c2c8ff] text-sm text-[#48507b] bg-white hover:bg-[#edf0ff]"
            >
              <List className="h-4 w-4 mr-1" /> 查看训练记录
            </Button>
            <Button
              onClick={() => router.push("/log")}
              className="button-gradient rounded-full text-sm px-5"
            >
              <Plus className="h-4 w-4 mr-1" /> 记录一次训练
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 mt-10 space-y-10">
        {fitScore.message && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl border border-[#ffe1cc] bg-[#fff7f0] px-6 py-4 text-sm text-[#744d34] shadow-sm"
          >
            {fitScore.message}
          </motion.div>
        )}

        <section className="grid gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            <IntensitySelector
              onSubmit={fitScore.submitScore}
              isSubmitting={fitScore.isSubmitting}
              hasRecordedToday={fitScore.hasRecordedToday}
            />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08 }}
            className="rounded-[30px] bg-white px-8 py-9 border border-border/80 card-glow"
          >
            <h3 className="section-label text-lg font-semibold text-[#25305b]">今日概览</h3>
            <div className="mt-6 grid gap-5 text-sm text-[#586093]">
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-[#f4f9ff] px-4 py-5">
                  <p className="text-xs text-[#7b84ab]">当前训练次数</p>
                  <p className="mt-2 text-3xl font-bold text-[#1f2a52]">{workoutStats.todayWorkoutCount}</p>
                </div>
                <div className="rounded-2xl bg-[#fff4f8] px-4 py-5">
                  <p className="text-xs text-[#a45a77]">总训练次数</p>
                  <p className="mt-2 text-3xl font-bold text-[#a03358]">{workoutStats.totalWorkouts}</p>
                </div>
              </div>
              <div className="rounded-2xl bg-[#fffdeb] px-4 py-5">
                <p className="text-xs text-[#9b8642]">连击提醒</p>
                <p className="mt-2 leading-6">
                  每天记录一次训练即可累计连击。完成 7 日与 30 日连击将解锁特别徽章。
                </p>
              </div>
            </div>
          </motion.div>
        </section>

        <section className="grid gap-8 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="rounded-[30px] bg-white px-8 py-9 border border-border/80 card-glow"
          >
            <StatsPanel userStats={fitScore.userStats} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.14 }}
            className="rounded-[30px] bg-white px-8 py-9 border border-border/80 card-glow"
          >
            <WorkoutStatsPanel
              totalWorkouts={workoutStats.totalWorkouts}
              todayWorkoutCount={workoutStats.todayWorkoutCount}
              isLoading={workoutStats.isLoading}
              onRefresh={workoutStats.refreshStats}
            />
          </motion.div>
        </section>

        <motion.section
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.18 }}
          className="rounded-[30px] bg-white border border-border/80 card-glow px-8 py-9"
        >
          <TrendVisualization
            workouts={workoutList.workouts}
            onDecrypt={workoutList.decryptWorkouts}
            isDecrypting={workoutList.isDecrypting}
            canDecrypt={workoutList.canDecrypt}
          />
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.22 }}
          className="rounded-[30px] bg-white border border-border/80 card-glow px-8 py-9"
        >
          <AchievementPanel
            achievements={achievementHub.achievements}
            earnedCount={achievementHub.earnedCount}
            eligibleCount={achievementHub.eligibleCount}
            onCheckEligibility={achievementHub.checkEligibility}
            onUnlockAchievement={achievementHub.unlockAchievement}
            onUnlockAll={achievementHub.unlockAllAchievements}
            isClaiming={achievementHub.isClaiming}
            isLoading={achievementHub.isLoading}
            message={achievementHub.message}
          />
        </motion.section>
      </main>

      <footer className="max-w-6xl mx-auto px-6 mt-14 text-sm text-[#8088aa] pb-12">
        <div className="rounded-3xl bg-white/70 border border-border/70 px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-[#48507b]">
            <Shield className="h-4 w-4" /> 加密保障：你的训练数据仅由你掌握。
          </div>
          <p>© {new Date().getFullYear()} FitTracker Studio</p>
        </div>
      </footer>
    </div>
  );
}


