// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {FHE, euint8, euint32, externalEuint8} from "@fhevm/solidity/lib/FHE.sol";
import {ZamaEthereumConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

/// @title FitScore - 加密健身评分系统
/// @notice 用户每天为健身质量评分（1-10分），评分完全加密存储
contract FitScore is ZamaEthereumConfig {
    // ============ 数据结构 ============
    
    struct UserProfile {
        euint32 totalRating;         // 累计总分（加密）
        euint32 sessionCount;        // 记录次数（加密）
        uint256 lastSessionDay;      // 最后记录日期（明文）
        uint256 activeStreak;        // 当前连续天数（明文）
        uint256 longestStreak;       // 最大连续天数（明文）
        uint8 achievements;          // 成就状态位（明文）
        bool activated;              // 是否已激活
    }
    
    // ============ 存储 ============
    
    // 用户档案 user => UserProfile
    mapping(address => UserProfile) public userProfiles;
    
    // 每日评分 user => day => encryptedRating (最近30天)
    mapping(address => mapping(uint256 => euint8)) private dailyRatings;
    
    // 记录所有评分的日期 user => day[]
    mapping(address => uint256[]) private sessionDays;
    
    // 记录某天是否已评分 user => day => bool
    mapping(address => mapping(uint256 => bool)) private dayCompleted;
    
    // ============ 事件 ============
    
    event SessionRecorded(
        address indexed user,
        uint256 indexed day,
        uint256 timestamp
    );
    
    event AchievementUnlocked(
        address indexed user,
        uint8 achievementType,
        uint256 timestamp
    );
    
    event StreakModified(
        address indexed user,
        uint256 activeStreak,
        uint256 longestStreak
    );
    
    // ============ 成就常量 ============
    
    uint8 constant ACHIEVEMENT_FIRST_SESSION = 1;    // 第一次评分
    uint8 constant ACHIEVEMENT_WEEK_WARRIOR = 2;     // 连续7天
    uint8 constant ACHIEVEMENT_MONTH_MASTER = 4;     // 连续30天
    uint8 constant ACHIEVEMENT_CENTURY_CLUB = 8;     // 累计100次记录
    
    // ============ 核心功能 ============
    
    /// @notice 记录每日健身评分（1-10分）
    /// @param encryptedRating 加密的评分
    /// @param inputProof 输入证明
    function recordSession(
        externalEuint8 encryptedRating,
        bytes calldata inputProof
    ) external {
        // 验证并转换加密输入
        euint8 rating = FHE.fromExternal(encryptedRating, inputProof);
        
        UserProfile storage profile = userProfiles[msg.sender];
        uint256 today = block.timestamp / 1 days;
        
        // 初始化用户档案
        if (!profile.activated) {
            profile.activated = true;
            profile.lastSessionDay = today;
            profile.activeStreak = 1;
            profile.longestStreak = 1;
            
            // 初始化加密计数器
            profile.totalRating = FHE.asEuint32(0);
            profile.sessionCount = FHE.asEuint32(0);
            
            // 授予第一个成就
            _grantAchievement(msg.sender, ACHIEVEMENT_FIRST_SESSION);
        } else {
            // 检查是否重复记录同一天
            require(
                !dayCompleted[msg.sender][today],
                "Already recorded today"
            );
            
            // 更新连续天数
            if (today == profile.lastSessionDay + 1) {
                // 连续记录
                profile.activeStreak++;
                if (profile.activeStreak > profile.longestStreak) {
                    profile.longestStreak = profile.activeStreak;
                }
            } else if (today > profile.lastSessionDay + 1) {
                // 中断连续
                profile.activeStreak = 1;
            }
            
            profile.lastSessionDay = today;
            
            emit StreakModified(msg.sender, profile.activeStreak, profile.longestStreak);
        }
        
        // 存储加密评分
        dailyRatings[msg.sender][today] = rating;
        sessionDays[msg.sender].push(today);
        dayCompleted[msg.sender][today] = true;
        
        // 将 euint8 转换为 euint32 进行累加
        euint32 rating32 = FHE.asEuint32(rating);
        
        // 累加总分和计数（FHE 同态运算）
        profile.totalRating = FHE.add(profile.totalRating, rating32);
        profile.sessionCount = FHE.add(profile.sessionCount, FHE.asEuint32(1));
        
        // 设置权限
        FHE.allowThis(rating);
        FHE.allow(rating, msg.sender);
        
        FHE.allowThis(profile.totalRating);
        FHE.allow(profile.totalRating, msg.sender);
        
        FHE.allowThis(profile.sessionCount);
        FHE.allow(profile.sessionCount, msg.sender);
        
        // 检查并授予成就
        _evaluateAchievements(msg.sender);
        
        emit SessionRecorded(msg.sender, today, block.timestamp);
    }
    
    /// @notice 获取用户的加密总分和记录次数
    /// @param user 用户地址
    /// @return totalRating 加密的累计总分
    /// @return sessionCount 加密的记录次数
    function getEncryptedStats(address user)
        external
        view
        returns (euint32 totalRating, euint32 sessionCount)
    {
        UserProfile storage profile = userProfiles[user];
        return (profile.totalRating, profile.sessionCount);
    }
    
    /// @notice 获取指定日期的加密评分
    /// @param user 用户地址
    /// @param day 日期（天数）
    /// @return 加密的评分
    function getRatingByDay(address user, uint256 day)
        external
        view
        returns (euint8)
    {
        return dailyRatings[user][day];
    }
    
    /// @notice 获取用户所有记录的日期列表
    /// @param user 用户地址
    /// @return 日期数组
    function getSessionDays(address user)
        external
        view
        returns (uint256[] memory)
    {
        return sessionDays[user];
    }
    
    /// @notice 获取用户统计信息（明文部分）
    /// @param user 用户地址
    /// @return lastDay 最后记录日期
    /// @return activeStreak 当前连续天数
    /// @return longestStreak 最大连续天数
    /// @return achievements 成就状态
    function getProfileStats(address user)
        external
        view
        returns (
            uint256 lastDay,
            uint256 activeStreak,
            uint256 longestStreak,
            uint8 achievements
        )
    {
        UserProfile storage profile = userProfiles[user];
        return (
            profile.lastSessionDay,
            profile.activeStreak,
            profile.longestStreak,
            profile.achievements
        );
    }
    
    /// @notice 检查今天是否已记录
    /// @param user 用户地址
    /// @return 是否已记录
    function isCompletedToday(address user) external view returns (bool) {
        uint256 today = block.timestamp / 1 days;
        return dayCompleted[user][today];
    }
    
    // ============ 内部函数 ============
    
    /// @notice 检查并授予成就
    function _evaluateAchievements(address user) internal {
        UserProfile storage profile = userProfiles[user];
        
        // 连续7天成就
        if (
            profile.activeStreak >= 7 &&
            (profile.achievements & ACHIEVEMENT_WEEK_WARRIOR) == 0
        ) {
            _grantAchievement(user, ACHIEVEMENT_WEEK_WARRIOR);
        }
        
        // 连续30天成就
        if (
            profile.activeStreak >= 30 &&
            (profile.achievements & ACHIEVEMENT_MONTH_MASTER) == 0
        ) {
            _grantAchievement(user, ACHIEVEMENT_MONTH_MASTER);
        }
        
        // 累计100次成就
        uint256 totalSessions = sessionDays[user].length;
        if (
            totalSessions >= 100 &&
            (profile.achievements & ACHIEVEMENT_CENTURY_CLUB) == 0
        ) {
            _grantAchievement(user, ACHIEVEMENT_CENTURY_CLUB);
        }
    }
    
    /// @notice 授予成就
    function _grantAchievement(address user, uint8 achievementType) internal {
        userProfiles[user].achievements |= achievementType;
        emit AchievementUnlocked(user, achievementType, block.timestamp);
    }
    
    /// @notice 检查用户是否拥有成就
    function hasAchievement(address user, uint8 achievementType)
        external
        view
        returns (bool)
    {
        return (userProfiles[user].achievements & achievementType) != 0;
    }
}


