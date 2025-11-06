"use client";

import { useState, useEffect, useCallback } from "react";
import { Contract, JsonRpcSigner } from "ethers";
import type { FhevmInstance } from "@/fhevm/fhevmTypes";
import type { Eip1193Provider, AbstractProvider } from "ethers";
import { FitScoreABI } from "@/abi/FitScoreABI";
import { FitScoreAddresses } from "@/abi/FitScoreAddresses";

interface UseFitScoreProps {
  instance: FhevmInstance | null;
  fhevmDecryptionSignatureStorage: any;
  eip1193Provider: Eip1193Provider | null;
  chainId: number | undefined;
  ethersSigner: JsonRpcSigner | undefined;
  ethersReadonlyProvider: AbstractProvider | null;
  sameChain: boolean;
  sameSigner: boolean;
}

export function useFitScore(props: UseFitScoreProps) {
  const {
    instance,
    fhevmDecryptionSignatureStorage,
    eip1193Provider,
    chainId,
    ethersSigner,
    ethersReadonlyProvider,
    sameChain,
    sameSigner,
  } = props;

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [hasRecordedToday, setHasRecordedToday] = useState(false);
  const [userStats, setUserStats] = useState<{
    lastDay: number;
    activeStreak: number;
    longestStreak: number;
    achievements: number;
  } | null>(null);
  const [isDeployed, setIsDeployed] = useState<boolean | null>(null);

  const contractAddress = chainId ? FitScoreAddresses[chainId] : undefined;

  useEffect(() => {
    if (!chainId || !ethersReadonlyProvider) {
      setIsDeployed(null);
      return;
    }

    const checkDeployment = async () => {
      try {
        const address = FitScoreAddresses[chainId];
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

  const loadUserStats = useCallback(async () => {
    if (!ethersReadonlyProvider || !contractAddress || !ethersSigner) return;

    try {
      const userAddress = await ethersSigner.getAddress();
      const contract = new Contract(contractAddress, FitScoreABI, ethersReadonlyProvider);

      const stats = await contract.getProfileStats(userAddress);
      setUserStats({
        lastDay: Number(stats[0]),
        activeStreak: Number(stats[1]),
        longestStreak: Number(stats[2]),
        achievements: Number(stats[3]),
      });

      const completed = await contract.isCompletedToday(userAddress);
      setHasRecordedToday(completed);
    } catch (error) {
      console.error("Error loading user stats:", error);
    }
  }, [ethersReadonlyProvider, contractAddress, ethersSigner]);

  useEffect(() => {
    if (sameChain && sameSigner) {
      loadUserStats();
    }
  }, [sameChain, sameSigner, loadUserStats]);

  const submitScore = async (rating: number) => {
    if (!instance || !eip1193Provider || !ethersSigner || !contractAddress) {
      setMessage("❌ FHEVM 未就绪或合约未部署");
      return false;
    }

    if (hasRecordedToday) {
      setMessage("❌ 今天已经记录过了");
      return false;
    }

    try {
      setIsSubmitting(true);
      setMessage("🔐 正在加密评分...");

      const signerAddress = await ethersSigner.getAddress();
      const contract = new Contract(contractAddress, FitScoreABI, ethersSigner);
      const ratingInput = instance.createEncryptedInput(contractAddress, signerAddress);
      ratingInput.add8(rating);
      const encryptedRating = await ratingInput.encrypt();

      setMessage("📝 正在提交到区块链...");
      const tx = await contract.recordSession(encryptedRating.handles[0], encryptedRating.inputProof);

      setMessage("⏳ 等待交易确认...");
      await tx.wait();

      setMessage("✅ 记录成功！");
      setHasRecordedToday(true);

      setTimeout(() => {
        loadUserStats();
        setMessage("");
      }, 1600);

      return true;
    } catch (error: any) {
      console.error("Error submitting score:", error);
      setMessage(`❌ 提交失败: ${error.message || "未知错误"}`);
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    submitScore,
    isSubmitting,
    message,
    hasRecordedToday,
    userStats,
    isDeployed,
    loadUserStats,
  };
}


