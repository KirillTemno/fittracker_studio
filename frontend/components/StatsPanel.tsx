"use client";

import { Award, Flame, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";

interface StatsPanelProps {
  userStats: {
    lastDay: number;
    activeStreak: number;
    longestStreak: number;
    achievements: number;
  } | null;
}

export function StatsPanel({ userStats }: StatsPanelProps) {
  if (!userStats) {
    return (
      <div className="rounded-[26px] border border-dashed border-[#d5d9ff] bg-[#f7f9ff] px-6 py-10 text-center text-sm text-[#7b84ab]">
        尚未生成个人统计，完成一次训练即可解锁。
      </div>
    );
  }

  const achievementCount = [1, 2, 4, 8].filter(
    (badge) => (userStats.achievements & badge) !== 0
  ).length;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-[#9aa0c4]">Streak Report</p>
          <h3 className="text-xl font-semibold text-[#25305b]">个人坚持度概览</h3>
        </div>
        <div className="rounded-full bg-[#f0f4ff] px-4 py-1 text-xs text-[#4d5790]">
          最后打卡：{userStats.lastDay ? new Date(userStats.lastDay * 86400000).toLocaleDateString() : "尚未记录"}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-[24px] border border-[#ffe5d8] bg-[#fff6f1] px-5 py-6"
        >
          <div className="flex items-center gap-3 text-[#a5522b]">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-white shadow-sm">
              <Flame className="h-4 w-4" />
            </span>
            <p className="text-sm font-semibold">当前连击</p>
          </div>
          <p className="mt-4 text-4xl font-bold text-[#1f2a52] leading-none">
            {userStats.activeStreak}
          </p>
          <p className="mt-2 text-xs text-[#a17a62]">连续记录天数</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="rounded-[24px] border border-[#d9e6ff] bg-[#eef5ff] px-5 py-6"
        >
          <div className="flex items-center gap-3 text-[#3c4d87]">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-white shadow-sm">
              <TrendingUp className="h-4 w-4" />
            </span>
            <p className="text-sm font-semibold">最长纪录</p>
          </div>
          <p className="mt-4 text-4xl font-bold text-[#1f2a52] leading-none">
            {userStats.longestStreak}
          </p>
          <p className="mt-2 text-xs text-[#6b7ab3]">历史最佳连续天数</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-[24px] border border-[#ffe1f0] bg-[#fff2f8] px-5 py-6"
        >
          <div className="flex items-center gap-3 text-[#a24367]">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-white shadow-sm">
              <Award className="h-4 w-4" />
            </span>
            <p className="text-sm font-semibold">成就徽章</p>
          </div>
          <p className="mt-4 text-4xl font-bold text-[#1f2a52] leading-none">
            {achievementCount}
          </p>
          <p className="mt-2 text-xs text-[#a96983]">累计解锁的徽章数量</p>
        </motion.div>
      </div>

      <div className="rounded-[24px] border border-[#e2e6ff] bg-[#f6f8ff] px-5 py-4 text-xs text-[#5f6a99]">
        小提示：保持在 5 以上的训练强度，并完成 7 天连击，即可在成就墙上解锁“坚韧不拔”徽章。
      </div>
    </div>
  );
}


