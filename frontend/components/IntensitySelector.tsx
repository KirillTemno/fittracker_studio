"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { getIntensityEmoji } from "@/lib/utils";
import { Sparkles } from "lucide-react";

interface IntensitySelectorProps {
  onSubmit: (intensity: number) => Promise<boolean>;
  isSubmitting: boolean;
  hasRecordedToday: boolean;
}

const intensityCopy: Record<string, string> = {
  "10": "巅峰挑战，保持呼吸与节奏",
  "9": "强劲爆发，注意拉伸恢复",
  "8": "高效训练，维持动力",
  "7": "高强度训练，节奏稳定",
  "6": "中高强度，循序渐进",
  "5": "适度训练，感受身体反馈",
  "4": "轻量训练，重启活力",
  "3": "舒展放松，恢复状态",
  "2": "柔和移动，激活肌群",
  "1": "温和热身，为训练做准备",
};

export function IntensitySelector({
  onSubmit,
  isSubmitting,
  hasRecordedToday,
}: IntensitySelectorProps) {
  const [intensity, setIntensity] = useState(6);

  const handleSubmit = async () => {
    const success = await onSubmit(intensity);
    if (success) {
      setIntensity(6);
    }
  };

  const description = intensityCopy[intensity.toString()];

  return (
    <div className="rounded-[30px] bg-white border border-border/80 card-glow px-8 py-9">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-[#7b84ab]">Daily Intensity</p>
          <h2 className="mt-2 text-2xl font-semibold text-[#1f2a52]">今日训练能量刻度</h2>
          <p className="mt-3 text-sm text-[#616a96]">
            选择你对今日训练强度的感受，该信息将以全同态加密的方式记录在链上。
          </p>
        </div>
        <motion.div
          key={intensity}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 180 }}
          className="relative flex h-28 w-28 items-center justify-center"
        >
          <div className="absolute inset-0 rounded-[28px] bg-gradient-to-br from-[#7ad7ff]/40 via-[#fff0f6]/60 to-[#00bfa6]/50 blur-xl"></div>
          <div className="relative h-24 w-24 rounded-[26px] bg-white shadow-lg border border-[#e3e7ff] flex flex-col items-center justify-center">
            <span className="text-4xl leading-none">
              {getIntensityEmoji(intensity)}
            </span>
            <span className="mt-2 text-4xl font-bold text-[#1f2a52]">
              {intensity}
            </span>
          </div>
        </motion.div>
      </div>

      <div className="mt-8">
        <Slider
          value={[intensity]}
          onValueChange={([value]) => setIntensity(value)}
          min={1}
          max={10}
          step={1}
          disabled={hasRecordedToday}
          className="cursor-pointer"
        />
        <div className="flex justify-between text-xs text-[#9aa0c4] mt-2">
          <span>恢复</span>
          <span>平衡</span>
          <span>极限</span>
        </div>
      </div>

      <div className="mt-6 rounded-2xl bg-[#f4f9ff] px-5 py-4 text-sm text-[#4a567f] flex items-start gap-3">
        <Sparkles className="h-4 w-4 text-[#00bfa6] mt-0.5" />
        <div>
          <p className="font-medium text-[#1f2a52]">训练提示</p>
          <p className="mt-1 leading-relaxed">{description}</p>
        </div>
      </div>

      <div className="mt-7">
        <Button
          onClick={handleSubmit}
          disabled={isSubmitting || hasRecordedToday}
          className="button-gradient w-full h-12 rounded-xl text-base font-semibold disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isSubmitting ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
              正在写入加密记录...
            </>
          ) : hasRecordedToday ? (
            <>今天已经完成打卡，明天继续保持！</>
          ) : (
            <>提交今日强度</>
          )}
        </Button>
      </div>
    </div>
  );
}


