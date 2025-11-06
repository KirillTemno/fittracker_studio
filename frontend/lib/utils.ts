import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// 健身强度表情符号
export function getIntensityEmoji(intensity: number): string {
  if (intensity >= 9) return "🔥";
  if (intensity >= 7) return "💪";
  if (intensity >= 5) return "⚡";
  if (intensity >= 3) return "🏃";
  return "🚶";
}

// 健身强度颜色
export function getIntensityColor(intensity: number): string {
  if (intensity >= 9) return "text-red-600";
  if (intensity >= 7) return "text-orange-600";
  if (intensity >= 5) return "text-yellow-600";
  if (intensity >= 3) return "text-green-600";
  return "text-blue-600";
}

// 活动类型标签
export function getActivityLabel(type: number): string {
  const labels = ["有氧运动", "力量训练", "柔韧性", "球类运动"];
  return labels[type] || "未知";
}

// 活动类型图标
export function getActivityIcon(type: number): string {
  const icons = ["🏃‍♂️", "🏋️", "🧘", "⚽"];
  return icons[type] || "💪";
}


