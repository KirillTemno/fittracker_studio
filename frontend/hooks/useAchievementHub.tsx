"use client";

import { useState, useEffect, useCallback } from "react";
import { Contract } from "ethers";
import type { AbstractProvider } from "ethers";
import { AchievementHubABI } from "@/abi/AchievementHubABI";
import { AchievementHubAddresses } from "@/abi/AchievementHubAddresses";

interface UseAchievementHubProps {
  chainId: number | undefined;
  ethersSigner: any;
  ethersReadonlyProvider: AbstractProvider | null;
  sameChain: boolean;
  sameSigner: boolean;
}

interface Achievement {
  id: number;
  title: string;
  details: string;
  unlocked: boolean;
  eligible: boolean;
  icon: string;
}

export function useAchievementHub(props: UseAchievementHubProps) {
  const { chainId, ethersSigner, ethersReadonlyProvider, sameChain, sameSigner } = props;

  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [earnedCount, setEarnedCount] = useState(0);
  const [eligibleCount, setEligibleCount] = useState(0);
  const [isClaiming, setIsClaiming] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");

  const contractAddress = chainId ? AchievementHubAddresses[chainId] : undefined;

  const ACHIEVEMENT_TYPES = [
    { id: 1, icon: "🏁" },
    { id: 2, icon: "⭐" },
    { id: 4, icon: "💎" },
    { id: 8, icon: "👑" },
  ];

  // 加载成就状态
  const loadAchievements = useCallback(async () => {
    if (!ethersReadonlyProvider || !contractAddress || !ethersSigner) return;

    setIsLoading(true);

    try {
      const userAddress = await ethersSigner.getAddress();
      const contract = new Contract(
        contractAddress,
        AchievementHubABI,
        ethersReadonlyProvider
      );

      const status = await contract.getUserAchievementStatus(userAddress);
      const unlockedBits = Number(status[0]);
      const eligibleBits = Number(status[1]);

      const achievementList = await Promise.all(
        ACHIEVEMENT_TYPES.map(async (type) => {
          try {
            const info = await contract.getAchievementInfo(type.id);
            return {
              id: type.id,
              title: info[0],
              details: info[1],
              unlocked: (unlockedBits & type.id) !== 0,
              eligible: (eligibleBits & type.id) !== 0,
              icon: type.icon,
            };
          } catch (error) {
            console.error(`Error loading achievement ${type.id}:`, error);
            return null;
          }
        })
      );

      const validAchievements = achievementList.filter((a) => a !== null) as Achievement[];
      setAchievements(validAchievements);
      setEarnedCount(validAchievements.filter((a) => a.unlocked).length);
      setEligibleCount(validAchievements.filter((a) => a.eligible).length);
    } catch (error) {
      console.error("Error loading achievements:", error);
    } finally {
      setIsLoading(false);
    }
  }, [ethersReadonlyProvider, contractAddress, ethersSigner]);

  // 检查可领取的成就
  const checkEligibility = async () => {
    if (!ethersSigner || !contractAddress) return;

    setMessage("🔍 正在检查成就...");

    try {
      const contract = new Contract(contractAddress, AchievementHubABI, ethersSigner);
      const tx = await contract.updateEligibility();
      await tx.wait();

      setMessage("✅ 检查完成");
      setTimeout(() => {
        loadAchievements();
        setMessage("");
      }, 1000);
    } catch (error: any) {
      console.error("Error checking eligibility:", error);
      setMessage(`❌ 检查失败: ${error.message || "未知错误"}`);
    }
  };

  // 领取单个成就
  const unlockAchievement = async (achievementId: number) => {
    if (!ethersSigner || !contractAddress) return;

    setIsClaiming(true);
    setMessage("🎉 正在领取成就...");

    try {
      const contract = new Contract(contractAddress, AchievementHubABI, ethersSigner);
      const tx = await contract.unlockAchievement(achievementId);
      await tx.wait();

      setMessage("✅ 成就已解锁！");
      setTimeout(() => {
        loadAchievements();
        setMessage("");
      }, 2000);
    } catch (error: any) {
      console.error("Error unlocking achievement:", error);
      setMessage(`❌ 领取失败: ${error.message || "未知错误"}`);
    } finally {
      setIsClaiming(false);
    }
  };

  // 领取所有成就
  const unlockAllAchievements = async () => {
    if (!ethersSigner || !contractAddress) return;

    setIsClaiming(true);
    setMessage("🎁 正在领取所有成就...");

    try {
      const contract = new Contract(contractAddress, AchievementHubABI, ethersSigner);
      const tx = await contract.unlockAllAchievements();
      await tx.wait();

      setMessage("✅ 所有成就已解锁！");
      setTimeout(() => {
        loadAchievements();
        setMessage("");
      }, 2000);
    } catch (error: any) {
      console.error("Error unlocking all achievements:", error);
      setMessage(`❌ 领取失败: ${error.message || "未知错误"}`);
    } finally {
      setIsClaiming(false);
    }
  };

  useEffect(() => {
    if (sameChain && sameSigner) {
      loadAchievements();
    }
  }, [sameChain, sameSigner, loadAchievements]);

  return {
    achievements,
    earnedCount,
    eligibleCount,
    isClaiming,
    isLoading,
    message,
    checkEligibility,
    unlockAchievement,
    unlockAllAchievements,
  };
}


