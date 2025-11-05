"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { cn, getIntensityEmoji } from "@/lib/utils";
import { useFhevm } from "@/fhevm/useFhevm";
import { useMetaMaskEthersSigner } from "@/hooks/metamask/useMetaMaskEthersSigner";
import { useWorkoutLog } from "@/hooks/useWorkoutLog";
import {
  ArrowLeft,
  Activity,
  Clock,
  Flame,
  Heart,
  MapPin,
  PenLine,
  Sparkle,
} from "lucide-react";

type ActivityType = "cardio" | "strength" | "flexibility" | "sports";

const typePresets: Record<ActivityType, { label: string; icon: string; gradient: string }> = {
  cardio: {
    label: "有氧唤醒",
    icon: "🏃‍♀️",
    gradient: "from-[#b5f5ec] to-[#87e8de]",
  },
  strength: {
    label: "力量雕刻",
    icon: "🏋️",
    gradient: "from-[#ffd6e7] to-[#ffadd2]",
  },
  flexibility: {
    label: "柔韧空间",
    icon: "🧘",
    gradient: "from-[#f9ffef] to-[#eaffd2]",
  },
  sports: {
    label: "竞技时刻",
    icon: "⚽",
    gradient: "from-[#fff1b8] to-[#ffd666]",
  },
};

export default function LogWorkoutPage() {
  const router = useRouter();

  const {
    provider,
    chainId,
    isConnected,
    connect,
    ethersSigner,
    sameChain,
    sameSigner,
    initialMockChains,
  } = useMetaMaskEthersSigner();

  const { instance: fhevmInstance } = useFhevm({
    provider,
    chainId,
    initialMockChains,
    enabled: true,
  });

  const workoutLog = useWorkoutLog({
    instance: fhevmInstance ?? null,
    chainId,
    ethersSigner,
    sameChain: sameChain.current?.(chainId) ?? false,
    sameSigner: sameSigner.current?.(ethersSigner) ?? false,
  });

  const [activityType, setActivityType] = useState<ActivityType>("cardio");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState(40);
  const [intensity, setIntensity] = useState(6);
  const [calBurned, setCalBurned] = useState(45);
  const [heartRate, setHeartRate] = useState(120);
  const [distance, setDistance] = useState(6);

  const handleSubmit = async () => {
    if (!isConnected) {
      connect();
      return;
    }

    if (!description.trim()) {
      alert("请在训练日记中简单描述本次训练内容");
      return;
    }

    if (!workoutLog.canSubmit) {
      alert("FHEVM 未就绪或合约未部署");
      return;
    }

    const typeMap = {
      cardio: 0,
      strength: 1,
      flexibility: 2,
      sports: 3,
    } satisfies Record<ActivityType, number>;

    const success = await workoutLog.submitWorkout({
      activityType: typeMap[activityType],
      description,
      duration,
      intensity,
      calBurned,
      heartRate,
      distance,
    });

    if (success) {
      setTimeout(() => router.push("/"), 1200);
    }
  };

  return (
    <div className="min-h-screen pb-20">
      <header className="pastel-header sticky top-0 z-30">
        <div className="max-w-5xl mx-auto flex items-center justify-between px-6 py-5">
          <Button
            variant="outline"
            className="rounded-full border-[#d7def8] text-[#48507b] bg-white hover:bg-[#edf0ff]"
            onClick={() => router.back()}
          >
            <ArrowLeft className="h-4 w-4 mr-1" /> 返回
          </Button>
          <div className="flex items-center gap-3 text-[#25305b]">
            <PenLine className="h-5 w-5" /> 新建训练记录
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 mt-10 grid gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-[32px] border border-[#e1e5ff] bg-white px-8 py-9 card-glow space-y-8"
        >
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-[#9aa0c4]">Training Journal</p>
            <h1 className="mt-2 text-2xl font-semibold text-[#1f2a52]">写下今天的训练故事</h1>
            <p className="mt-3 text-sm text-[#5f6a99] leading-relaxed">
              这些信息会以加密形式发布，仅有你自己能解锁查看。坚持记录，趋势与洞察会在时间里自然浮现。
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {(Object.keys(typePresets) as ActivityType[]).map((type) => {
              const preset = typePresets[type];
              const active = activityType === type;
              return (
                <button
                  key={type}
                  onClick={() => setActivityType(type)}
                  className={cn(
                    "group rounded-[24px] border px-5 py-4 text-left transition-all",
                    active
                      ? "border-transparent text-[#25305b] shadow-lg"
                      : "border-[#e4e8ff] text-[#7b84ab] bg-white hover:border-[#bec6ff] hover:-translate-y-1",
                  )}
                  style={active ? { backgroundImage: `linear-gradient(135deg, ${preset.gradient})` } : undefined}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{preset.icon}</span>
                    <div>
                      <p className="text-sm font-semibold">{preset.label}</p>
                      <p className="mt-1 text-xs text-[#7b84ab]">
                        {type === "cardio" && "提升心肺耐力"}
                        {type === "strength" && "增强力量线条"}
                        {type === "flexibility" && "打开关节空间"}
                        {type === "sports" && "体能对抗时刻"}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rounded-[24px] border border-[#d9def8] bg-[#f8f9ff] px-5 py-4">
            <label className="flex items-center gap-2 text-sm font-medium text-[#25305b]">
              <Sparkle className="h-4 w-4 text-[#00bfa6]" /> 训练日记
            </label>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="记录训练环境、动作组合或感受……"
              className="mt-3 w-full min-h-[140px] rounded-[18px] border border-[#dbe0ff] bg-white px-4 py-3 text-sm text-[#445083] shadow-inner focus:border-[#00bfa6] focus:outline-none"
              maxLength={500}
            />
            <p className="mt-2 text-right text-[11px] text-[#a0a6c7]">{description.length}/500</p>
          </div>

          <div className="rounded-[24px] border border-[#e1e5ff] bg-[#f7f9ff] px-5 py-5">
            <div className="flex items-center justify-between text-sm text-[#4d5790]">
              <span className="font-medium flex items-center gap-2"><Clock className="h-4 w-4" /> 训练时长</span>
              <span className="text-2xl font-semibold text-[#1f2a52]">{duration} 分钟</span>
            </div>
            <Slider
              value={[duration]}
              onValueChange={([value]) => setDuration(value)}
              min={5}
              max={180}
              step={5}
              className="mt-4"
            />
          </div>

          <div className="rounded-[24px] border border-[#ffe5f2] bg-[#fff7fb] px-5 py-5">
            <div className="flex items-center justify-between text-sm text-[#a24367]">
              <span className="font-medium flex items-center gap-2"><Activity className="h-4 w-4" /> 强度自评</span>
              <span className="text-2xl font-semibold">{intensity}/10</span>
            </div>
            <div className="mt-4 flex items-center justify-between rounded-[18px] bg-white px-4 py-3 text-[#25305b]">
              <span className="text-3xl">{getIntensityEmoji(intensity)}</span>
              <span className="text-xs text-[#7b84ab]">1（恢复）— 10（爆发）</span>
            </div>
            <Slider
              value={[intensity]}
              onValueChange={([value]) => setIntensity(value)}
              min={1}
              max={10}
              step={1}
              className="mt-4"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-[24px] border border-[#ffe8d7] bg-[#fff5eb] px-5 py-5">
              <div className="flex items-center justify-between text-sm text-[#a46030]">
                <span className="font-medium flex items-center gap-2"><Flame className="h-4 w-4" /> 估算热量</span>
                <span className="text-xl font-semibold">{calBurned} 千卡</span>
              </div>
              <Slider
                value={[calBurned]}
                onValueChange={([value]) => setCalBurned(value)}
                min={10}
                max={120}
                step={5}
                className="mt-4"
              />
            </div>

            <div className="rounded-[24px] border border-[#ffe1ed] bg-[#fff4fa] px-5 py-5">
              <div className="flex items-center justify-between text-sm text-[#a24367]">
                <span className="font-medium flex items-center gap-2"><Heart className="h-4 w-4" /> 平均心率</span>
                <span className="text-xl font-semibold">{heartRate} bpm</span>
              </div>
              <Slider
                value={[heartRate]}
                onValueChange={([value]) => setHeartRate(value)}
                min={60}
                max={200}
                step={5}
                className="mt-4"
              />
            </div>

            <div className="rounded-[24px] border border-[#d7e7ff] bg-[#eef5ff] px-5 py-5">
              <div className="flex items-center justify-between text-sm text-[#3c6ba6]">
                <span className="font-medium flex items-center gap-2"><MapPin className="h-4 w-4" /> 距离</span>
                <span className="text-xl font-semibold">{distance} 公里</span>
              </div>
              <Slider
                value={[distance]}
                onValueChange={([value]) => setDistance(value)}
                min={0}
                max={60}
                step={1}
                className="mt-4"
              />
            </div>
          </div>

          {workoutLog.message && (
            <div className="rounded-[24px] border border-[#d9def8] bg-[#eff2ff] px-4 py-3 text-sm text-[#4d5790]">
              {workoutLog.message}
            </div>
          )}

          <div className="pt-2">
            {isConnected ? (
              <Button
                onClick={handleSubmit}
                disabled={workoutLog.isSubmitting || !description.trim() || !workoutLog.canSubmit}
                className="button-gradient w-full h-12 rounded-xl text-base font-semibold disabled:opacity-60"
              >
                {workoutLog.isSubmitting ? "正在加密写入..." : "提交训练记录"}
              </Button>
            ) : (
              <Button onClick={connect} className="button-gradient w-full h-12 rounded-xl text-base font-semibold">
                🦊 连接钱包开始记录
              </Button>
            )}
            <p className="mt-3 text-center text-[11px] text-[#9aa0c4]">提交后数据将以 FHEVM 加密形式写入链上，仅你本人可解密查看。</p>
            {workoutLog.isDeployed === false && (
              <p className="mt-2 text-center text-xs text-[#ff7a50]">当前网络未部署 WorkoutLog 合约</p>
            )}
          </div>
        </motion.section>

        <motion.aside
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-[32px] border border-[#e1e5ff] bg-white px-7 py-8 card-glow space-y-6"
        >
          <div className="rounded-[24px] border border-[#d9def8] bg-[#f4f7ff] px-5 py-5 text-sm text-[#516099]">
            <h3 className="text-sm font-semibold text-[#25305b]">加密写入如何工作？</h3>
            <p className="mt-2 leading-6">
              通过 FHEVM，你的训练评分、时长和卡路里等信息被加密后再写入区块链。链上数据对外不可见，即使在公共网络也能确保隐私安全。
            </p>
          </div>
          <div className="rounded-[24px] border border-[#ffe1d2] bg-[#fff7f1] px-5 py-5 text-sm text-[#946548]">
            <h3 className="text-sm font-semibold text-[#824e2c]">记录灵感</h3>
            <ul className="mt-3 space-y-2 text-xs leading-5">
              <li>· 写下今天的训练重点，例如动作组合或节奏。</li>
              <li>· 记录自己身体反馈，方便未来调整训练计划。</li>
              <li>· 标注特殊事项：补给、天气、心情等。</li>
            </ul>
          </div>
          <div className="rounded-[24px] border border-[#ffe1ef] bg-[#fff5f9] px-5 py-5 text-sm text-[#a25572]">
            <h3 className="text-sm font-semibold">坚持小技巧</h3>
            <p className="mt-2">设置提醒，在固定时间记录；完成 7 天连击时会收到徽章奖励。</p>
          </div>
        </motion.aside>
      </main>
    </div>
  );
}


