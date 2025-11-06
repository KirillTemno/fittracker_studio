"use client";

import { useState, useEffect, useCallback } from "react";
import { Contract } from "ethers";
import type { AbstractProvider } from "ethers";
import { WorkoutLogABI } from "@/abi/WorkoutLogABI";
import { WorkoutLogAddresses } from "@/abi/WorkoutLogAddresses";

interface UseWorkoutLogStatsProps {
  chainId: number | undefined;
  ethersSigner: any;
  ethersReadonlyProvider: AbstractProvider | null;
  sameChain: boolean;
  sameSigner: boolean;
}

export function useWorkoutLogStats(props: UseWorkoutLogStatsProps) {
  const { chainId, ethersSigner, ethersReadonlyProvider, sameChain, sameSigner } = props;

  const [totalWorkouts, setTotalWorkouts] = useState(0);
  const [todayWorkoutCount, setTodayWorkoutCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const contractAddress = chainId ? WorkoutLogAddresses[chainId] : undefined;

  const refreshStats = useCallback(async () => {
    if (!ethersReadonlyProvider || !contractAddress || !ethersSigner) return;

    setIsLoading(true);

    try {
      const userAddress = await ethersSigner.getAddress();
      const contract = new Contract(
        contractAddress,
        WorkoutLogABI,
        ethersReadonlyProvider
      );

      const workoutIds = await contract.getUserWorkoutIds(userAddress);
      setTotalWorkouts(workoutIds.length);

      const todayCount = await contract.getTodayWorkoutCount(userAddress);
      setTodayWorkoutCount(Number(todayCount));
    } catch (error) {
      console.error("Error refreshing stats:", error);
    } finally {
      setIsLoading(false);
    }
  }, [ethersReadonlyProvider, contractAddress, ethersSigner]);

  useEffect(() => {
    if (sameChain && sameSigner) {
      refreshStats();
    }
  }, [sameChain, sameSigner, refreshStats]);

  return {
    totalWorkouts,
    todayWorkoutCount,
    isLoading,
    refreshStats,
  };
}


