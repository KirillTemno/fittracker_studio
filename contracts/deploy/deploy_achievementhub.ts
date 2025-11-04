import { DeployFunction } from "hardhat-deploy/types";
import { HardhatRuntimeEnvironment } from "hardhat/types";

const func: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const { deploy } = hre.deployments;

  // 获取 WorkoutLog 合约地址
  const workoutLogDeployment = await hre.deployments.get("WorkoutLog");
  const workoutLogAddress = workoutLogDeployment.address;

  const deployed = await deploy("AchievementHub", {
    from: deployer,
    args: [workoutLogAddress],
    log: true,
  });

  console.log(`AchievementHub contract deployed at: ${deployed.address}`);
  console.log(`Using WorkoutLog at: ${workoutLogAddress}`);
};

export default func;
func.id = "deploy_achievementhub";
func.tags = ["AchievementHub"];
func.dependencies = ["WorkoutLog"];


