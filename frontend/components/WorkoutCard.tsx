"use client";

import { motion } from "framer-motion";
import { getActivityIcon, getActivityLabel, getIntensityEmoji } from "@/lib/utils";
import { WorkoutItem } from "@/hooks/useWorkoutLogList";
import { Clock, Flame, Heart, MapPin } from "lucide-react";

interface WorkoutCardProps {
  workout: WorkoutItem;
  index: number;
}

export function WorkoutCard({ workout, index }: WorkoutCardProps) {
  const date = new Date(workout.timestamp * 1000);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03 }}
      className="rounded-[26px] border border-[#e1e5ff] bg-white px-5 py-5 shadow-[0_18px_35px_rgba(36,53,142,0.08)] hover:shadow-[0_24px_40px_rgba(36,53,142,0.12)] transition-shadow"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f4f7ff] text-2xl">
            {getActivityIcon(workout.activityType)}
          </div>
          <div>
            <p className="text-base font-semibold text-[#25305b]">
              {getActivityLabel(workout.activityType)}
            </p>
            <p className="text-xs text-[#8a92b5]">
              {date.toLocaleDateString("zh-CN", {
                month: "short",
                day: "numeric",
              })}
              ·{" "}
              {date.toLocaleTimeString("zh-CN", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>
        </div>
        {!workout.decrypted && (
          <span className="rounded-full bg-[#f2f4ff] px-3 py-1 text-[11px] text-[#7b84ab]">
            🔒 已加密
          </span>
        )}
      </div>

      {workout.decrypted ? (
        <div className="mt-4 grid gap-3 text-xs text-[#5f6a99] sm:grid-cols-2">
          <div className="rounded-[18px] bg-[#eef5ff] px-3 py-3">
            <div className="flex items-center gap-2 text-[#3c4d87]">
              <Clock className="h-4 w-4" /> 时长
            </div>
            <p className="mt-2 text-xl font-semibold text-[#1f2a52]">{workout.duration} 分钟</p>
          </div>
          <div className="rounded-[18px] bg-[#fff0f5] px-3 py-3">
            <div className="flex items-center gap-2 text-[#a24367]">
              <span className="text-lg">{getIntensityEmoji(workout.intensity || 0)}</span> 强度
            </div>
            <p className="mt-2 text-xl font-semibold text-[#a24367]">{workout.intensity}/10</p>
          </div>
          <div className="rounded-[18px] bg-[#fff7eb] px-3 py-3">
            <div className="flex items-center gap-2 text-[#a46030]">
              <Flame className="h-4 w-4" /> 消耗
            </div>
            <p className="mt-2 text-xl font-semibold text-[#a46030]">{workout.calBurned} 千卡</p>
          </div>
          <div className="rounded-[18px] bg-[#edfff5] px-3 py-3">
            <div className="flex items-center gap-2 text-[#2c8c62]">
              <Heart className="h-4 w-4" /> 心率
            </div>
            <p className="mt-2 text-xl font-semibold text-[#2c8c62]">{workout.heartRate ?? "--"} bpm</p>
          </div>
          {workout.distance !== undefined && workout.distance > 0 && (
            <div className="rounded-[18px] bg-[#f3f9ff] px-3 py-3">
              <div className="flex items-center gap-2 text-[#3c6ba6]">
                <MapPin className="h-4 w-4" /> 距离
              </div>
              <p className="mt-2 text-xl font-semibold text-[#3c6ba6]">{workout.distance} 公里</p>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-4 rounded-[18px] border border-dashed border-[#d5d9ff] bg-[#f8faff] px-4 py-4 text-xs text-[#7b84ab]">
          详细数据处于加密状态，点击页面顶部的“解密训练详情”按钮即可查看。
        </div>
      )}
    </motion.div>
  );
}


