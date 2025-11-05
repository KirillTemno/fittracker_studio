"use client";

import { Button } from "@/components/ui/button";
import { BadgeCheck, Gift, Trophy } from "lucide-react";
import { motion } from "framer-motion";

interface Achievement {
  id: number;
  title: string;
  details: string;
  unlocked: boolean;
  eligible: boolean;
  icon: string;
}

interface AchievementPanelProps {
  achievements: Achievement[];
  earnedCount: number;
  eligibleCount: number;
  onCheckEligibility: () => Promise<void>;
  onUnlockAchievement: (achievementId: number) => Promise<void>;
  onUnlockAll: () => Promise<void>;
  isClaiming: boolean;
  isLoading: boolean;
  message: string;
}

const badgeBackground = [
  "linear-gradient(135deg, #fff0f6, #ffd6e7)",
  "linear-gradient(135deg, #f9ffef, #eaffd2)",
  "linear-gradient(135deg, #eef6ff, #d4e4ff)",
  "linear-gradient(135deg, #fff4e0, #ffe0b1)",
];

export function AchievementPanel({
  achievements,
  earnedCount,
  eligibleCount,
  onCheckEligibility,
  onUnlockAchievement,
  onUnlockAll,
  isClaiming,
  isLoading,
  message,
}: AchievementPanelProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-[#9aa0c4]">Badge Shelf</p>
          <h3 className="text-xl font-semibold text-[#25305b] flex items-center gap-2">
            <Trophy className="h-5 w-5" /> 成就墙
          </h3>
          <p className="text-xs text-[#7b84ab] mt-2">
            已解锁 {earnedCount}/{achievements.length} 个徽章
            {eligibleCount > 0 && <span className="ml-1 text-[#ff7a50]"> · {eligibleCount} 个待领取</span>}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            onClick={onCheckEligibility}
            disabled={isLoading || isClaiming}
            variant="outline"
            className="rounded-full border-[#d7def8] text-[#48507b] bg-white hover:bg-[#edf0ff]"
          >
            {isLoading ? "正在刷新..." : "检查可领取"}
          </Button>
          {eligibleCount > 0 && (
            <Button
              onClick={onUnlockAll}
              disabled={isClaiming}
              className="button-gradient rounded-full px-5"
            >
              <Gift className="h-4 w-4 mr-1" /> 一键领取
            </Button>
          )}
        </div>
      </div>

      {message && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-[#ffe1f0] bg-[#fff5f9] px-4 py-3 text-sm text-[#a25572]"
        >
          {message}
        </motion.div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {achievements.map((achievement, index) => (
          <motion.div
            key={achievement.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="relative rounded-[24px] border border-[#e5e8ff] bg-white px-5 py-6 shadow-sm"
            style={{
              backgroundImage: achievement.unlocked
                ? badgeBackground[index % badgeBackground.length]
                : "linear-gradient(135deg, #ffffff, #f6f7fb)",
            }}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="text-4xl">{achievement.icon}</div>
              {achievement.unlocked && (
                <span className="inline-flex items-center gap-1 rounded-full bg-white/80 px-3 py-1 text-[10px] font-medium text-[#2c8c62] shadow-sm">
                  <BadgeCheck className="h-3 w-3" /> 已拥有
                </span>
              )}
            </div>
            <h4 className="mt-4 text-base font-semibold text-[#25305b]">{achievement.title}</h4>
            <p className="mt-2 text-xs text-[#7b84ab] leading-relaxed">{achievement.details}</p>

            {achievement.eligible && !achievement.unlocked && (
              <Button
                onClick={() => onUnlockAchievement(achievement.id)}
                disabled={isClaiming}
                size="sm"
                className="mt-5 w-full rounded-full bg-[#00bfa6] hover:bg-[#04a38e] text-white text-xs"
              >
                领取徽章
              </Button>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}


