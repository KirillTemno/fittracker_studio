"use client";

import { Button } from "@/components/ui/button";
import { Activity, Calendar, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";

interface WorkoutStatsPanelProps {
  totalWorkouts: number;
  todayWorkoutCount: number;
  isLoading: boolean;
  onRefresh: () => void;
}

export function WorkoutStatsPanel({
  totalWorkouts,
  todayWorkoutCount,
  isLoading,
  onRefresh,
}: WorkoutStatsPanelProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-[#9aa0c4]">Training Summary</p>
          <h3 className="text-xl font-semibold text-[#25305b]">训练统计</h3>
        </div>
        <Button
          variant="outline"
          size="icon"
          onClick={onRefresh}
          disabled={isLoading}
          className="rounded-full border-[#d7def8] text-[#4d5790] hover:bg-[#edf0ff]"
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
        </Button>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-[24px] border border-[#d9e6ff] bg-gradient-to-br from-[#f2f6ff] to-[#ffffff] px-6 py-8 text-center"
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-sm text-[#3c4d87]">
          <Activity className="h-5 w-5" />
        </div>
        <p className="mt-4 text-xs text-[#7b84ab]">累计训练次数</p>
        <p className="mt-2 text-5xl font-bold text-[#1f2a52] leading-none">{totalWorkouts}</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08 }}
        className="rounded-[24px] border border-[#ffe7d5] bg-gradient-to-r from-[#fff5ec] to-[#ffeef7] px-6 py-6"
      >
        <div className="flex items-center gap-4 text-[#a25a2d]">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white shadow-sm">
            <Calendar className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-semibold">今日已完成 {todayWorkoutCount} 次训练</p>
            <p className="text-xs text-[#c0875b] mt-1">
              记录越多，趋势越清晰。每天的小步坚持会沉淀成长期洞察。
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}


