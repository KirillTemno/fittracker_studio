// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {FHE, euint32, externalEuint32} from "@fhevm/solidity/lib/FHE.sol";
import {ZamaEthereumConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

/// @notice WorkoutLog 合约接口
interface IWorkoutLog {
    function getUserWorkoutIds(address user) external view returns (uint256[] memory);
    function getTodayWorkoutCount(address user) external view returns (uint256);
}

/// @title AchievementHub - 成就系统（手动领取）
/// @notice 用户满足条件后需要手动领取成就
contract AchievementHub is ZamaEthereumConfig {
    
    // ============ 成就定义 ============
    
    struct Achievement {
        string title;             // 成就标题
        string details;           // 成就详情
        uint8 achievementType;    // 成就类型位
        bool enabled;             // 是否启用
    }
    
    struct UserAchievementStatus {
        uint8 unlockedAchievements;   // 已解锁的成就（位图）
        uint8 eligibleAchievements;   // 可领取的成就（位图）
        uint256 lastUnlockTime;       // 最后领取时间
    }
    
    // ============ 成就类型常量 ============
    
    uint8 public constant ACHIEVEMENT_FIRST_WORKOUT = 1;     // 第一次记录运动
    uint8 public constant ACHIEVEMENT_FIVE_WORKOUTS = 2;     // 累计5次记录
    uint8 public constant ACHIEVEMENT_TEN_WORKOUTS = 4;      // 累计10次记录
    uint8 public constant ACHIEVEMENT_FIFTY_WORKOUTS = 8;    // 累计50次记录
    
    // ============ 存储 ============
    
    IWorkoutLog public workoutLogContract;
    mapping(address => UserAchievementStatus) public userAchievementStatus;
    mapping(uint8 => Achievement) public achievements;
    
    // ============ 事件 ============
    
    event AchievementUnlocked(
        address indexed user,
        uint8 achievementType,
        string achievementTitle,
        uint256 timestamp
    );
    
    event EligibilityRefreshed(
        address indexed user,
        uint8 eligibleAchievements
    );
    
    // ============ 构造函数 ============
    
    constructor(address _workoutLogContract) {
        workoutLogContract = IWorkoutLog(_workoutLogContract);
        
        // 初始化成就定义
        achievements[ACHIEVEMENT_FIRST_WORKOUT] = Achievement({
            title: "First Step",
            details: "Complete first workout record",
            achievementType: ACHIEVEMENT_FIRST_WORKOUT,
            enabled: true
        });
        
        achievements[ACHIEVEMENT_FIVE_WORKOUTS] = Achievement({
            title: "Getting Started",
            details: "5 workout records",
            achievementType: ACHIEVEMENT_FIVE_WORKOUTS,
            enabled: true
        });
        
        achievements[ACHIEVEMENT_TEN_WORKOUTS] = Achievement({
            title: "Momentum Builder",
            details: "10 workout records",
            achievementType: ACHIEVEMENT_TEN_WORKOUTS,
            enabled: true
        });
        
        achievements[ACHIEVEMENT_FIFTY_WORKOUTS] = Achievement({
            title: "Fitness Champion",
            details: "50 workout records",
            achievementType: ACHIEVEMENT_FIFTY_WORKOUTS,
            enabled: true
        });
    }
    
    // ============ 核心功能 ============
    
    /// @notice 检查并更新可领取的成就
    /// @dev 用户调用此函数检查自己可以领取哪些成就
    function updateEligibility() external {
        UserAchievementStatus storage status = userAchievementStatus[msg.sender];
        
        // 获取用户总记录数
        uint256[] memory workoutIds = workoutLogContract.getUserWorkoutIds(msg.sender);
        uint256 totalWorkouts = workoutIds.length;
        
        uint8 newEligible = 0;
        
        // 检查每个成就条件
        if (totalWorkouts >= 1 && !_hasAchievement(status.unlockedAchievements, ACHIEVEMENT_FIRST_WORKOUT)) {
            newEligible |= ACHIEVEMENT_FIRST_WORKOUT;
        }
        
        if (totalWorkouts >= 5 && !_hasAchievement(status.unlockedAchievements, ACHIEVEMENT_FIVE_WORKOUTS)) {
            newEligible |= ACHIEVEMENT_FIVE_WORKOUTS;
        }
        
        if (totalWorkouts >= 10 && !_hasAchievement(status.unlockedAchievements, ACHIEVEMENT_TEN_WORKOUTS)) {
            newEligible |= ACHIEVEMENT_TEN_WORKOUTS;
        }
        
        if (totalWorkouts >= 50 && !_hasAchievement(status.unlockedAchievements, ACHIEVEMENT_FIFTY_WORKOUTS)) {
            newEligible |= ACHIEVEMENT_FIFTY_WORKOUTS;
        }
        
        status.eligibleAchievements = newEligible;
        
        emit EligibilityRefreshed(msg.sender, newEligible);
    }
    
    /// @notice 领取单个成就
    /// @param achievementType 成就类型
    function unlockAchievement(uint8 achievementType) external {
        UserAchievementStatus storage status = userAchievementStatus[msg.sender];
        
        // 检查成就是否可领取
        require(
            _hasAchievement(status.eligibleAchievements, achievementType),
            "Achievement not eligible"
        );
        
        // 检查是否已解锁
        require(
            !_hasAchievement(status.unlockedAchievements, achievementType),
            "Achievement already unlocked"
        );
        
        // 授予成就
        status.unlockedAchievements |= achievementType;
        
        // 从可领取中移除
        status.eligibleAchievements &= ~achievementType;
        
        // 更新领取时间
        status.lastUnlockTime = block.timestamp;
        
        emit AchievementUnlocked(
            msg.sender,
            achievementType,
            achievements[achievementType].title,
            block.timestamp
        );
    }
    
    /// @notice 批量领取所有可领取的成就
    function unlockAllAchievements() external {
        UserAchievementStatus storage status = userAchievementStatus[msg.sender];
        
        require(status.eligibleAchievements > 0, "No achievements to unlock");
        
        uint8 eligible = status.eligibleAchievements;
        
        // 逐个领取
        if (_hasAchievement(eligible, ACHIEVEMENT_FIRST_WORKOUT)) {
            _unlockSingle(msg.sender, ACHIEVEMENT_FIRST_WORKOUT);
        }
        if (_hasAchievement(eligible, ACHIEVEMENT_FIVE_WORKOUTS)) {
            _unlockSingle(msg.sender, ACHIEVEMENT_FIVE_WORKOUTS);
        }
        if (_hasAchievement(eligible, ACHIEVEMENT_TEN_WORKOUTS)) {
            _unlockSingle(msg.sender, ACHIEVEMENT_TEN_WORKOUTS);
        }
        if (_hasAchievement(eligible, ACHIEVEMENT_FIFTY_WORKOUTS)) {
            _unlockSingle(msg.sender, ACHIEVEMENT_FIFTY_WORKOUTS);
        }
        
        status.eligibleAchievements = 0;
        status.lastUnlockTime = block.timestamp;
    }
    
    /// @notice 获取用户成就状态
    function getUserAchievementStatus(address user)
        external
        view
        returns (
            uint8 unlockedAchievements,
            uint8 eligibleAchievements,
            uint256 lastUnlockTime
        )
    {
        UserAchievementStatus storage status = userAchievementStatus[user];
        return (
            status.unlockedAchievements,
            status.eligibleAchievements,
            status.lastUnlockTime
        );
    }
    
    /// @notice 检查用户是否拥有某个成就
    function hasAchievement(address user, uint8 achievementType)
        external
        view
        returns (bool)
    {
        return _hasAchievement(userAchievementStatus[user].unlockedAchievements, achievementType);
    }
    
    /// @notice 获取成就信息
    function getAchievementInfo(uint8 achievementType)
        external
        view
        returns (
            string memory title,
            string memory details,
            bool enabled
        )
    {
        Achievement storage achievement = achievements[achievementType];
        return (achievement.title, achievement.details, achievement.enabled);
    }
    
    // ============ 内部函数 ============
    
    function _hasAchievement(uint8 achievementMap, uint8 achievementType)
        internal
        pure
        returns (bool)
    {
        return (achievementMap & achievementType) != 0;
    }
    
    function _unlockSingle(address user, uint8 achievementType) internal {
        UserAchievementStatus storage status = userAchievementStatus[user];
        status.unlockedAchievements |= achievementType;
        
        emit AchievementUnlocked(
            user,
            achievementType,
            achievements[achievementType].title,
            block.timestamp
        );
    }
}


