"use client";

import { useState, useEffect, useCallback } from "react";
import { Contract } from "ethers";
import type { FhevmInstance } from "@/fhevm/fhevmTypes";
import type { AbstractProvider } from "ethers";
import { WorkoutLogABI } from "@/abi/WorkoutLogABI";
import { WorkoutLogAddresses } from "@/abi/WorkoutLogAddresses";
import { FhevmDecryptionSignature } from "@/fhevm/FhevmDecryptionSignature";

interface UseWorkoutLogListProps {
  instance: FhevmInstance | null;
  fhevmDecryptionSignatureStorage: any;
  chainId: number | undefined;
  ethersSigner: any;
  ethersReadonlyProvider: AbstractProvider | null;
  sameChain: boolean;
  sameSigner: boolean;
}

export interface WorkoutItem {
  workoutId: number;
  timestamp: number;
  activityType: number;
  descriptionHash: string;
  duration?: number;
  intensity?: number;
  calBurned?: number;
  heartRate?: number;
  distance?: number;
  decrypted: boolean;
  handles?: {
    duration: string;
    intensity: string;
    calBurned: string;
    heartRate: string;
    distance: string;
  };
}

export function useWorkoutLogList({
  instance,
  fhevmDecryptionSignatureStorage,
  chainId,
  ethersSigner,
  ethersReadonlyProvider,
  sameChain,
  sameSigner,
}: UseWorkoutLogListProps) {
  const [workouts, setWorkouts] = useState<WorkoutItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isDecrypting, setIsDecrypting] = useState(false);
  const [message, setMessage] = useState("");
  const [isDeployed, setIsDeployed] = useState<boolean | null>(null);

  const contractAddress = chainId ? WorkoutLogAddresses[chainId] : undefined;

  useEffect(() => {
    if (!chainId || !ethersReadonlyProvider) {
      setIsDeployed(null);
      return;
    }

    const checkDeployment = async () => {
      try {
        const address = WorkoutLogAddresses[chainId];
        if (!address) {
          setIsDeployed(false);
          return;
        }

        const code = await ethersReadonlyProvider.getCode(address);
        setIsDeployed(code !== "0x");
      } catch (error) {
        console.error("Error checking deployment:", error);
        setIsDeployed(false);
      }
    };

    checkDeployment();
  }, [chainId, ethersReadonlyProvider]);

  const loadWorkouts = useCallback(async () => {
    if (!ethersReadonlyProvider || !contractAddress || !ethersSigner) return;

    setIsLoading(true);
    setMessage("📋 正在加载运动记录...");

    try {
      const userAddress = await ethersSigner.getAddress();
      const contract = new Contract(contractAddress, WorkoutLogABI, ethersReadonlyProvider);
      const workoutIds = await contract.getUserWorkoutIds(userAddress);

      const loaded: WorkoutItem[] = [];
      for (const id of workoutIds) {
        try {
          const workout = await contract.getWorkout(userAddress, id);
          loaded.push({
            workoutId: Number(id),
            timestamp: Number(workout[0]),
            activityType: Number(workout[1]),
            descriptionHash: workout[2],
            decrypted: false,
            handles: {
              duration: workout[3].toString(),
              intensity: workout[4].toString(),
              calBurned: workout[5].toString(),
              heartRate: workout[6].toString(),
              distance: workout[7].toString(),
            },
          });
        } catch (error) {
          console.error(`Error loading workout ${id}:`, error);
        }
      }

      loaded.sort((a, b) => b.timestamp - a.timestamp);
      setWorkouts(loaded);
      setMessage(loaded.length ? "" : "暂无训练记录");
    } catch (error) {
      console.error("Error loading workouts:", error);
      setMessage("❌ 加载失败");
    } finally {
      setIsLoading(false);
    }
  }, [ethersReadonlyProvider, contractAddress, ethersSigner]);

  const decryptWorkouts = useCallback(async () => {
    if (!instance || !contractAddress || !ethersSigner || workouts.length === 0) {
      return;
    }

    try {
      setIsDecrypting(true);
      setMessage("🔓 正在生成解密签名...");

      const sig = await FhevmDecryptionSignature.loadOrSign(
        instance,
        [contractAddress as `0x${string}`],
        ethersSigner,
        fhevmDecryptionSignatureStorage
      );

      if (!sig) {
        setMessage("❌ 无法生成解密签名");
        return;
      }

      const handlePairs: { handle: string; contractAddress: string }[] = [];
      workouts.forEach((workout) => {
        if (!workout.handles) return;
        handlePairs.push({ handle: workout.handles.duration, contractAddress: contractAddress! });
        handlePairs.push({ handle: workout.handles.intensity, contractAddress: contractAddress! });
        handlePairs.push({ handle: workout.handles.calBurned, contractAddress: contractAddress! });
        handlePairs.push({ handle: workout.handles.heartRate, contractAddress: contractAddress! });
        handlePairs.push({ handle: workout.handles.distance, contractAddress: contractAddress! });
      });

      setMessage("🔓 正在解密训练详情...");

      const decrypted = await instance.userDecrypt(
        handlePairs,
        sig.privateKey,
        sig.publicKey,
        sig.signature,
        sig.contractAddresses,
        sig.userAddress,
        sig.startTimestamp,
        sig.durationDays
      );

      const decryptedMap = decrypted as Record<string, string | number | undefined>;
      const updated = workouts.map((workout) => {
        if (!workout.handles) return workout;
        return {
          ...workout,
          duration: Number(decryptedMap[workout.handles.duration] ?? 0),
          intensity: Number(decryptedMap[workout.handles.intensity] ?? 0),
          calBurned: Number(decryptedMap[workout.handles.calBurned] ?? 0),
          heartRate: Number(decryptedMap[workout.handles.heartRate] ?? 0),
          distance: Number(decryptedMap[workout.handles.distance] ?? 0),
          decrypted: true,
        };
      });

      setWorkouts(updated);
      setMessage("✅ 解密完成");
      setTimeout(() => setMessage(""), 2000);
    } catch (error) {
      console.error("Error decrypting workouts:", error);
      setMessage("❌ 解密失败");
    } finally {
      setIsDecrypting(false);
    }
  }, [instance, contractAddress, ethersSigner, workouts, fhevmDecryptionSignatureStorage]);

  useEffect(() => {
    if (sameChain && sameSigner) {
      loadWorkouts();
    }
  }, [sameChain, sameSigner, loadWorkouts]);

  const canDecrypt = Boolean(instance && !isDecrypting && workouts.length > 0);

  return {
    workouts,
    isLoading,
    isDecrypting,
    message,
    isDeployed,
    loadWorkouts,
    decryptWorkouts,
    canDecrypt,
  };
}


