"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { Contract, JsonRpcSigner } from "ethers";
import type { FhevmInstance } from "@/fhevm/fhevmTypes";
import { WorkoutLogABI } from "@/abi/WorkoutLogABI";
import { WorkoutLogAddresses } from "@/abi/WorkoutLogAddresses";

interface UseWorkoutLogProps {
  instance: FhevmInstance | null;
  chainId: number | undefined;
  ethersSigner: JsonRpcSigner | undefined;
  sameChain: boolean;
  sameSigner: boolean;
}

interface WorkoutData {
  activityType: number;
  description: string;
  duration: number;
  intensity: number;
  calBurned: number;
  heartRate: number;
  distance: number;
}

export function useWorkoutLog({ instance, chainId, ethersSigner, sameChain, sameSigner }: UseWorkoutLogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [isDeployed, setIsDeployed] = useState<boolean | null>(null);

  const submittingRef = useRef(false);

  const contractAddress = useMemo(() => {
    if (!chainId) return undefined;
    return WorkoutLogAddresses[chainId];
  }, [chainId]);

  useEffect(() => {
    if (!chainId || !ethersSigner) {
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
        const provider = ethersSigner.provider;
        const code = await provider.getCode(address);
        setIsDeployed(code !== "0x");
      } catch (error) {
        console.error("Error checking deployment:", error);
        setIsDeployed(false);
      }
    };

    checkDeployment();
  }, [chainId, ethersSigner]);

  const resetSubmitting = () => {
    submittingRef.current = false;
    setIsSubmitting(false);
  };

  const submitWorkout = async (workoutData: WorkoutData) => {
    if (submittingRef.current) return false;

    if (!instance || !ethersSigner || !contractAddress) {
      setMessage("❌ FHEVM 未就绪或合约未部署");
      return false;
    }

    if (!sameChain || !sameSigner) {
      setMessage("⚠️ 请确认钱包连接到正确的链并保持同一账户");
      return false;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setMessage("🔐 正在准备加密输入...");

    try {
      const signerAddress = await ethersSigner.getAddress();
      const contract = new Contract(contractAddress, WorkoutLogABI, ethersSigner);

      const encodeNumber = async (bits: 8 | 16, value: number, label: string) => {
        setMessage(`🔐 正在加密${label}...`);
        const input = instance.createEncryptedInput(contractAddress, signerAddress);
        if (bits === 16) {
          input.add16(value);
        } else {
          input.add8(value);
        }
        return input.encrypt();
      };

      const encDuration = await encodeNumber(16, workoutData.duration, "时长");
      const encIntensity = await encodeNumber(8, workoutData.intensity, "强度");
      const encCalories = await encodeNumber(8, workoutData.calBurned, "热量");
      const encHeartRate = await encodeNumber(8, workoutData.heartRate, "心率");
      const encDistance = await encodeNumber(8, workoutData.distance, "距离");

      setMessage("📝 正在提交到区块链...");

      const tx = await contract.logWorkout(
        workoutData.activityType,
        workoutData.description,
        encDuration.handles[0],
        encDuration.inputProof,
        encIntensity.handles[0],
        encIntensity.inputProof,
        encCalories.handles[0],
        encCalories.inputProof,
        encHeartRate.handles[0],
        encHeartRate.inputProof,
        encDistance.handles[0],
        encDistance.inputProof
      );

      setMessage(`⏳ 等待交易确认: ${tx.hash.slice(0, 10)}...`);
      const receipt = await tx.wait();

      if (receipt?.status === 1) {
        setMessage("✅ 运动记录成功！");
        setTimeout(() => setMessage(""), 1800);
        return true;
      }

      setMessage("❌ 交易未成功，请稍后再试");
      return false;
    } catch (error: any) {
      console.error("Error submitting workout:", error);
      setMessage(`❌ 提交失败: ${error?.message || "未知错误"}`);
      return false;
    } finally {
      resetSubmitting();
    }
  };

  const canSubmit = Boolean(!isSubmitting && instance && ethersSigner && contractAddress && sameChain && sameSigner && isDeployed);

  return {
    submitWorkout,
    isSubmitting,
    message,
    isDeployed,
    canSubmit,
  };
}


