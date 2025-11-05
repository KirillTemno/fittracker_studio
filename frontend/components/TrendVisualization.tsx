"use client";

import { Button } from "@/components/ui/button";
import { TrendingUp, Lock, Unlock } from "lucide-react";
import { WorkoutItem } from "@/hooks/useWorkoutLogList";
import { getActivityIcon, getActivityLabel } from "@/lib/utils";
import { motion } from "framer-motion";

interface TrendVisualizationProps {
  workouts: WorkoutItem[];
  onDecrypt: () => Promise<void>;
  isDecrypting: boolean;
  canDecrypt: boolean;
}

export function TrendVisualization({
  workouts,
  onDecrypt,
  isDecrypting,
  canDecrypt,
}: TrendVisualizationProps) {
  const recentWorkouts = workouts.slice(0, 10);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-[#9aa0c4]">Training Timeline</p>
          <h3 className="text-xl font-semibold text-[#25305b] flex items-center gap-2">
            <TrendingUp className="h-5 w-5" /> 最新 10 次训练轨迹
          </h3>
        </div>
        {recentWorkouts.length > 0 && (
          <Button
            onClick={onDecrypt}
            disabled={!canDecrypt || isDecrypting}
            variant="outline"
            className="rounded-full border-[#d7def8] text-[#48507b] bg-white hover:bg-[#edf0ff]"
          >
            {isDecrypting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-[#7d89c4] mr-2" />
                正在解密...
              </>
            ) : recentWorkouts[0]?.decrypted ? (
              <>
                <Unlock className="h-4 w-4 mr-2" /> 已解密
              </>
            ) : (
              <>
                <Lock className="h-4 w-4 mr-2" /> 解密训练详情
              </>
            )}
          </Button>
        )}
      </div>

      {recentWorkouts.length === 0 ? (
        <div className="rounded-[24px] border border-dashed border-[#d5d9ff] bg-[#f8faff] px-6 py-16 text-center">
          <div className="text-5xl">📒</div>
          <p className="mt-4 text-sm text-[#7b84ab]">暂无训练记录，去记录页添加第一条吧。</p>
        </div>
      ) : (
        <div className="relative pl-6">
          <span className="absolute left-1 top-0 bottom-0 w-0.5 bg-gradient-to-b from-[#cbd6ff] to-transparent"></span>
          <div className="space-y-4">
            {recentWorkouts.map((workout, index) => (
              <motion.div
                key={workout.workoutId}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04 }}
                className="relative rounded-[22px] border border-[#e6e9ff] bg-white px-5 py-4 shadow-sm"
              >
                <span className="absolute -left-[18px] top-6 h-3 w-3 rounded-full bg-gradient-to-br from-[#7ad7ff] to-[#ff6f91] shadow-md"></span>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f3f6ff] text-2xl">
                      {getActivityIcon(workout.activityType)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#25305b]">
                        {getActivityLabel(workout.activityType)}
                      </p>
                      <p className="text-xs text-[#8a92b5]">
                        {new Date(workout.timestamp * 1000).toLocaleString("zh-CN", {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="text-xs text-[#7b84ab]">
                    #{workout.workoutId.toString().padStart(4, "0")}
                  </div>
                </div>

                {workout.decrypted ? (
                  <div className="mt-3 grid gap-3 text-xs text-[#5a638a] sm:grid-cols-4">
                    <div className="rounded-xl bg-[#f2f8ff] px-3 py-2">
                      <span className="text-[#3c4d87] font-semibold">时长</span>
                      <p className="mt-1 text-base font-bold text-[#1f2a52]">{workout.duration} 分钟</p>
                    </div>
                    <div className="rounded-xl bg-[#fff4f8] px-3 py-2">
                      <span className="text-[#9b4a6b] font-semibold">强度</span>
                      <p className="mt-1 text-base font-bold text-[#9b4a6b]">{workout.intensity}</p>
                    </div>
                    <div className="rounded-xl bg-[#fff8ec] px-3 py-2">
                      <span className="text-[#a87134] font-semibold">消耗</span>
                      <p className="mt-1 text-base font-bold text-[#a87134]">{workout.calBurned} 千卡</p>
                    </div>
                    <div className="rounded-xl bg-[#edfff7] px-3 py-2">
                      <span className="text-[#2c8c62] font-semibold">心率</span>
                      <p className="mt-1 text-base font-bold text-[#2c8c62]">{workout.heartRate ?? "-"} bpm</p>
                    </div>
                  </div>
                ) : (
                  <div className="mt-3 rounded-xl bg-[#f4f6ff] px-3 py-2 text-xs text-[#7b84ab]">
                    🔒 详细数据已加密，点击解密按钮后即可查看。
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}


