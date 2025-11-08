#!/usr/bin/env node

import { writeFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const CONTRACTS_PATH = resolve(__dirname, "../../contracts");
const ABI_OUTPUT_PATH = resolve(__dirname, "../abi");

const contracts = [
  { name: "FitScore", artifact: "FitScore" },
  { name: "WorkoutLog", artifact: "WorkoutLog" },
  { name: "AchievementHub", artifact: "AchievementHub" },
];

async function generateABI() {
  for (const contract of contracts) {
    try {
      // 读取 artifact
      const artifactPath = `${CONTRACTS_PATH}/artifacts/contracts/${contract.artifact}.sol/${contract.name}.json`;
      const artifact = await import(artifactPath, { assert: { type: "json" } });
      
      const abi = artifact.default.abi;

      // 写入 ABI 文件
      const abiContent = `// Auto-generated - Do not edit manually\nexport const ${contract.name}ABI = ${JSON.stringify(abi, null, 2)} as const;\n`;
      writeFileSync(`${ABI_OUTPUT_PATH}/${contract.name}ABI.ts`, abiContent);

      console.log(`✅ Generated ${contract.name}ABI.ts`);

      // 读取部署地址
      let addresses = {};
      
      // 尝试读取 localhost 部署
      try {
        const localhostPath = `${CONTRACTS_PATH}/deployments/localhost/${contract.name}.json`;
        const localhostDeploy = await import(localhostPath, { assert: { type: "json" } });
        addresses[31337] = localhostDeploy.default.address;
      } catch (e) {
        console.log(`ℹ️  No localhost deployment for ${contract.name}`);
      }

      // 尝试读取 sepolia 部署
      try {
        const sepoliaPath = `${CONTRACTS_PATH}/deployments/sepolia/${contract.name}.json`;
        const sepoliaDeploy = await import(sepoliaPath, { assert: { type: "json" } });
        addresses[11155111] = sepoliaDeploy.default.address;
      } catch (e) {
        console.log(`ℹ️  No sepolia deployment for ${contract.name}`);
      }

      // 写入地址文件
      const addressContent = `// Auto-generated - Do not edit manually\nexport const ${contract.name}Addresses: { [chainId: number]: string } = ${JSON.stringify(addresses, null, 2)};\n`;
      writeFileSync(`${ABI_OUTPUT_PATH}/${contract.name}Addresses.ts`, addressContent);

      console.log(`✅ Generated ${contract.name}Addresses.ts`);
    } catch (error) {
      console.error(`❌ Error generating ABI for ${contract.name}:`, error.message);
    }
  }

  console.log("\n🎉 ABI generation complete!");
}

generateABI().catch(console.error);


