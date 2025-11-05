"use client";

import { useFhevm } from "@/fhevm/useFhevm";
import { useInMemoryStorage } from "@/hooks/useInMemoryStorage";
import { useMetaMaskEthersSigner } from "@/hooks/metamask/useMetaMaskEthersSigner";
import { useWorkoutLogList } from "@/hooks/useWorkoutLogList";
import { WorkoutCard } from "@/components/WorkoutCard";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, RefreshCw, Sparkle } from "lucide-react";

export default function WorkoutsPage() {
  const router = useRouter();
  const { storage: fhevmDecryptionSignatureStorage } = useInMemoryStorage();

  const {
    provider,
    chainId,
    isConnected,
    connect,
    ethersSigner,
    ethersReadonlyProvider,
    sameChain,
    sameSigner,
    initialMockChains,
  } = useMetaMaskEthersSigner();

  const { instance: fhevmInstance, status: fhevmStatus } = useFhevm({
    provider,
    chainId,
    initialMockChains,
    enabled: true,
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

  if (!isConnected) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6">
        <div className="max-w-md w-full rounded-[30px] border border-[#d9def8] bg-white px-8 py-10 text-center card-glow">
          <div className="text-5xl">🔐</div>
          <h2 className="mt-4 text-xl font-semibold text-[#25305b]">请先连接钱包</h2>
          <p className="mt-2 text-sm text-[#7b84ab]">连接后即可查看你的训练记录。</p>
          <Button onClick={connect} className="button-gradient w-full mt-6 h-12 rounded-xl text-base font-semibold">
            🦊 连接 MetaMask
          </Button>
        </div>
      </div>
    );
  }

  if (workoutList.isDeployed === false) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6">
        <div className="max-w-md w-full rounded-[30px] border border-[#ffd8c2] bg-[#fff6f0] px-8 py-10 text-center shadow-lg">
          <div className="text-5xl">⚠️</div>
          <h2 className="mt-4 text-xl font-semibold text-[#824e2c]">当前网络未部署 WorkoutLog 合约</h2>
          <p className="mt-3 text-sm text-[#a87b54]">请切换网络或完成合约部署后再试。</p>
        </div>
      </div>
    );
  }

  const decryptDisabled = !workoutList.canDecrypt || workoutList.isDecrypting;

  return (
    <div className="pb-16">
      <header className="pastel-header sticky top-0 z-30">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4 px-6 py-5">
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              className="rounded-full border-[#d7def8] text-[#48507b] bg-white hover:bg-[#edf0ff]"
              onClick={() => router.back()}
            >
              <ArrowLeft className="h-4 w-4 mr-1" /> 返回
            </Button>
            <div>
              <p className="text-lg font-semibold text-[#25305b]">训练档案</p>
              <p className="text-xs text-[#7b84ab]">解锁训练趋势，回看每一次努力</p>
            </div>
          </div>
          <div className="flex items-center flex-wrap gap-3">
            <Button
              variant="outline"
              onClick={workoutList.loadWorkouts}
              disabled={workoutList.isLoading}
              className="rounded-full border-[#d7def8] text-[#48507b] bg-white hover:bg-[#edf0ff]"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${workoutList.isLoading ? "animate-spin" : ""}`} /> 刷新
            </Button>
            <Button
              onClick={() => router.push("/log")}
              className="button-gradient rounded-full px-6"
            >
              <Plus className="h-4 w-4 mr-1" /> 新记录
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 mt-10 space-y-10">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="rounded-[30px] border border-[#e1e5ff] bg-white px-7 py-6 card-glow flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs text-[#7b84ab]">FHEVM 状态</p>
              <p className={`text-base font-semibold ${fhevmStatus === "ready" ? "text-[#00bfa6]" : "text-[#a24367]"}`}>
                {fhevmStatus === "ready" ? "加密引擎在线" : fhevmStatus === "loading" ? "正在连接加密节点" : "暂未连接"}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-[#7b84ab]">记录总数</p>
              <p className="text-3xl font-bold text-[#25305b]">{workoutList.workouts.length}</p>
            </div>
            <div className="w-full rounded-[22px] border border-dashed border-[#d7def8] bg-[#f5f7ff] px-4 py-3 text-xs text-[#5f6a99]">
              小贴士：解密之后即可在“趋势洞察”功能中查看训练曲线与平均强度。
            </div>
          </div>

          {workoutList.workouts.length > 0 && (
            <div className="rounded-[30px] border border-[#ffe1ef] bg-[#fff5f9] px-7 py-6 card-glow space-y-3 text-sm text-[#a25572]">
              <div className="flex items-center gap-2 text-[#824e2c]">
                <Sparkle className="h-4 w-4" /> 解密提醒
              </div>
              <p>首次点击解密时会请求 FHEVM 授权。解密完成后，可随时再次查看，无需重复授权。</p>
              <Button
                onClick={workoutList.decryptWorkouts}
                disabled={decryptDisabled}
                className="w-full rounded-full bg-[#00bfa6] hover:bg-[#049c88] text-white text-sm"
              >
                {workoutList.isDecrypting ? "正在解密..." : "解密全部训练详情"}
              </Button>
            </div>
          )}
        </div>

        {workoutList.message && (
          <div className="rounded-[24px] border border-[#d9def8] bg-[#eff2ff] px-5 py-4 text-sm text-[#4d5790]">
            {workoutList.message}
          </div>
        )}

        {workoutList.isLoading ? (
          <div className="rounded-[30px] border border-[#e1e5ff] bg-white px-8 py-16 text-center card-glow">
            <div className="mx-auto h-12 w-12 animate-spin rounded-full border-b-2 border-[#7d89c4]" />
            <p className="mt-4 text-sm text-[#7b84ab]">正在加载训练记录...</p>
          </div>
        ) : workoutList.workouts.length === 0 ? (
          <div className="rounded-[30px] border border-[#d9def8] bg-[#f5f7ff] px-8 py-16 text-center card-glow">
            <div className="text-5xl">📂</div>
            <p className="mt-4 text-base font-semibold text-[#25305b]">还没有训练记录</p>
            <p className="mt-2 text-sm text-[#7b84ab]">立即记录一次训练，解锁趋势洞察。</p>
            <Button onClick={() => router.push("/log")} className="button-gradient mt-6 rounded-full px-6">
              记录第一条训练
            </Button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {workoutList.workouts.map((workout, index) => (
              <WorkoutCard key={workout.workoutId} workout={workout} index={index} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}


