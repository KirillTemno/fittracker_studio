// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {FHE, euint8, euint16, euint32, externalEuint8, externalEuint16} from "@fhevm/solidity/lib/FHE.sol";
import {ZamaEthereumConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

/// @title WorkoutLog - 详细的运动记录合约
/// @notice 支持记录运动类型、时长、强度等详细信息
contract WorkoutLog is ZamaEthereumConfig {
    
    // ============ 枚举 ============
    
    enum ActivityType { Cardio, Strength, Flexibility, Sports }
    
    // ============ 数据结构 ============
    
    struct Workout {
        uint256 timestamp;           // 时间戳（明文）
        ActivityType activityType;   // 运动类型（明文）
        bytes32 descriptionHash;     // 运动描述的哈希（明文）
        euint16 encryptedDuration;   // 时长（分钟，加密）
        euint8 encryptedIntensity;   // 强度评分 1-10（加密）
        euint8 encryptedCalBurned;   // 消耗卡路里（百卡，加密）
        euint8 encryptedHeartRate;   // 平均心率（加密，可选）
        euint8 encryptedDistance;    // 距离（公里，加密，可选）
        bool exists;                 // 记录是否存在
    }
    
    struct DailyOverview {
        euint32 totalDuration;       // 总时长（加密）
        euint32 avgIntensity;        // 平均强度（加密）
        uint256 workoutCount;        // 运动次数（明文）
        bool initialized;
    }
    
    // ============ 存储 ============
    
    // 用户的运动记录 user => workoutId => Workout
    mapping(address => mapping(uint256 => Workout)) public workouts;
    
    // 用户的运动ID列表 user => workoutId[]
    mapping(address => uint256[]) public userWorkoutIds;
    
    // 每日概览 user => day => DailyOverview
    mapping(address => mapping(uint256 => DailyOverview)) public dailyOverviews;
    
    // 下一个运动ID
    mapping(address => uint256) public nextWorkoutId;
    
    // ============ 事件 ============
    
    event WorkoutLogged(
        address indexed user,
        uint256 indexed workoutId,
        uint256 timestamp,
        ActivityType activityType,
        bytes32 descriptionHash
    );
    
    event WorkoutRemoved(
        address indexed user,
        uint256 indexed workoutId
    );
    
    // ============ 核心功能 ============
    
    /// @notice 记录一次运动
    function logWorkout(
        ActivityType activityType,
        string calldata description,
        externalEuint16 encryptedDuration,
        bytes calldata durationProof,
        externalEuint8 encryptedIntensity,
        bytes calldata intensityProof,
        externalEuint8 encryptedCalBurned,
        bytes calldata calBurnedProof,
        externalEuint8 encryptedHeartRate,
        bytes calldata heartRateProof,
        externalEuint8 encryptedDistance,
        bytes calldata distanceProof
    ) external returns (uint256 workoutId) {
        // 验证并转换加密输入
        euint16 duration = FHE.fromExternal(encryptedDuration, durationProof);
        euint8 intensity = FHE.fromExternal(encryptedIntensity, intensityProof);
        euint8 calBurned = FHE.fromExternal(encryptedCalBurned, calBurnedProof);
        euint8 heartRate = FHE.fromExternal(encryptedHeartRate, heartRateProof);
        euint8 distance = FHE.fromExternal(encryptedDistance, distanceProof);
        
        // 生成运动ID
        workoutId = nextWorkoutId[msg.sender]++;
        
        // 计算描述的哈希
        bytes32 descHash = keccak256(abi.encodePacked(description));
        
        // 存储运动记录
        workouts[msg.sender][workoutId] = Workout({
            timestamp: block.timestamp,
            activityType: activityType,
            descriptionHash: descHash,
            encryptedDuration: duration,
            encryptedIntensity: intensity,
            encryptedCalBurned: calBurned,
            encryptedHeartRate: heartRate,
            encryptedDistance: distance,
            exists: true
        });
        
        // 添加到用户运动列表
        userWorkoutIds[msg.sender].push(workoutId);
        
        // 设置权限
        FHE.allowThis(duration);
        FHE.allow(duration, msg.sender);
        
        FHE.allowThis(intensity);
        FHE.allow(intensity, msg.sender);
        
        FHE.allowThis(calBurned);
        FHE.allow(calBurned, msg.sender);
        
        FHE.allowThis(heartRate);
        FHE.allow(heartRate, msg.sender);
        
        FHE.allowThis(distance);
        FHE.allow(distance, msg.sender);
        
        // 更新每日概览
        _refreshDailyOverview(msg.sender, duration, intensity);
        
        emit WorkoutLogged(msg.sender, workoutId, block.timestamp, activityType, descHash);
    }
    
    /// @notice 获取用户的运动记录
    function getWorkout(address user, uint256 workoutId)
        external
        view
        returns (
            uint256 timestamp,
            ActivityType activityType,
            bytes32 descriptionHash,
            euint16 encryptedDuration,
            euint8 encryptedIntensity,
            euint8 encryptedCalBurned,
            euint8 encryptedHeartRate,
            euint8 encryptedDistance
        )
    {
        Workout storage workout = workouts[user][workoutId];
        require(workout.exists, "Workout does not exist");
        
        return (
            workout.timestamp,
            workout.activityType,
            workout.descriptionHash,
            workout.encryptedDuration,
            workout.encryptedIntensity,
            workout.encryptedCalBurned,
            workout.encryptedHeartRate,
            workout.encryptedDistance
        );
    }
    
    /// @notice 获取用户所有运动ID
    function getUserWorkoutIds(address user) external view returns (uint256[] memory) {
        return userWorkoutIds[user];
    }
    
    /// @notice 获取每日概览
    function getDailyOverview(address user, uint256 day)
        external
        view
        returns (
            euint32 totalDuration,
            euint32 avgIntensity,
            uint256 workoutCount
        )
    {
        DailyOverview storage overview = dailyOverviews[user][day];
        return (
            overview.totalDuration,
            overview.avgIntensity,
            overview.workoutCount
        );
    }
    
    /// @notice 获取今天的运动次数
    function getTodayWorkoutCount(address user) external view returns (uint256) {
        uint256 today = block.timestamp / 1 days;
        return dailyOverviews[user][today].workoutCount;
    }
    
    /// @notice 删除运动记录
    function removeWorkout(uint256 workoutId) external {
        require(workouts[msg.sender][workoutId].exists, "Workout does not exist");
        
        workouts[msg.sender][workoutId].exists = false;
        
        emit WorkoutRemoved(msg.sender, workoutId);
    }
    
    // ============ 内部函数 ============
    
    /// @notice 更新每日概览
    function _refreshDailyOverview(
        address user,
        euint16 duration,
        euint8 intensity
    ) internal {
        uint256 today = block.timestamp / 1 days;
        DailyOverview storage overview = dailyOverviews[user][today];
        
        if (!overview.initialized) {
            overview.totalDuration = FHE.asEuint32(0);
            overview.avgIntensity = FHE.asEuint32(0);
            overview.workoutCount = 0;
            overview.initialized = true;
        }
        
        // 累加时长
        euint32 duration32 = FHE.asEuint32(duration);
        overview.totalDuration = FHE.add(overview.totalDuration, duration32);
        
        // 更新平均强度（累加后前端解密计算）
        euint32 intensity32 = FHE.asEuint32(intensity);
        overview.avgIntensity = FHE.add(overview.avgIntensity, intensity32);
        
        // 增加运动次数
        overview.workoutCount++;
        
        // 设置权限
        FHE.allowThis(overview.totalDuration);
        FHE.allow(overview.totalDuration, user);
        
        FHE.allowThis(overview.avgIntensity);
        FHE.allow(overview.avgIntensity, user);
    }
}


