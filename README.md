# 🏋️ FitTracker - 健身运动隐私追踪系统

基于 FHEVM（全同态加密虚拟机）技术的隐私保护健身运动追踪 DApp。

## ✨ 特性

- 🔐 **完全隐私保护** - 使用 FHEVM 全同态加密技术，运动数据完全加密存储在区块链上
- 💪 **健身评分系统** - 每日记录健身强度评分（FitScore合约）
- 📊 **详细运动日志** - 记录运动类型、时长、强度、卡路里等详细数据（WorkoutLog合约）
- 🏆 **成就系统** - 根据运动记录解锁成就徽章（AchievementHub合约）
- 🎨 **现代化UI** - 深色运动风格，霓虹光效，响应式设计
- 🔗 **MetaMask 集成** - 便捷的钱包连接和交易管理

## 🏗️ 项目结构

```
饮食02/action/
├── contracts/              # 智能合约
│   ├── contracts/
│   │   ├── FitScore.sol           # 健身评分合约
│   │   ├── WorkoutLog.sol         # 运动日志合约
│   │   └── AchievementHub.sol     # 成就系统合约
│   ├── deploy/                    # 部署脚本
│   ├── fhevmTemp/                 # FHEVM 预编译合约
│   └── hardhat.config.ts          # Hardhat 配置
│
└── frontend/               # 前端应用
    ├── app/                       # Next.js 页面
    │   ├── page.tsx              # 主页
    │   ├── log/page.tsx          # 记录运动页面
    │   └── workouts/page.tsx     # 查看记录页面
    ├── components/                # React 组件
    ├── hooks/                     # 自定义 Hooks
    ├── abi/                       # 合约 ABI
    └── fhevm/                     # FHEVM SDK 集成
```

## 🚀 快速开始

### 前置要求

- Node.js 20+
- MetaMask 钱包
- pnpm 或 npm

### 1. 安装依赖

```bash
# 安装合约依赖
cd contracts
npm install

# 安装前端依赖
cd ../frontend
npm install
```

### 2. 启动本地 FHEVM 节点

在一个终端窗口中：

```bash
cd contracts
npm run node
```

这将启动本地 Hardhat 节点，支持 FHEVM 加密操作。

### 3. 部署合约

在另一个终端窗口中：

```bash
cd contracts
npm run deploy:local
```

部署完成后，合约地址会显示在终端中。

### 4. 生成 ABI

```bash
cd frontend
npm run genabi
```

这会自动从合约 artifacts 生成 TypeScript ABI 文件。

### 5. 启动前端

```bash
cd frontend
npm run dev
```

访问 [http://localhost:3000](http://localhost:3000)

### 6. 连接 MetaMask

1. 打开 MetaMask
2. 添加本地网络：
   - 网络名称: Localhost 8545
   - RPC URL: http://localhost:8545
   - Chain ID: 31337
   - 货币符号: ETH
3. 导入测试账户（使用 Hardhat 提供的私钥）
4. 在应用中点击"连接 MetaMask"

## 📖 使用指南

### 记录健身评分

1. 在主页上，使用滑块选择今天的健身强度（1-10分）
2. 点击"加密并记录评分"按钮
3. 确认 MetaMask 交易
4. 评分将被加密存储在区块链上

### 记录运动详情

1. 点击导航栏的"记录运动"按钮
2. 选择运动类型（有氧、力量、柔韧、球类）
3. 填写运动描述、时长、强度等信息
4. 点击"加密并提交记录"
5. 确认交易

### 查看运动记录

1. 点击"我的记录"按钮
2. 查看加密的运动记录列表
3. 点击"解密所有记录"查看详细数据
4. 只有你能看到自己的解密数据

### 获得成就

1. 在主页底部查看成就面板
2. 点击"检查成就"更新可领取的成就
3. 点击"领取"或"领取全部"解锁成就

## 🔧 智能合约

### FitScore.sol

健身评分合约，记录用户每日健身强度评分。

**主要方法：**
- `recordSession(encryptedRating, inputProof)` - 记录加密的健身评分
- `getEncryptedStats(user)` - 获取加密的统计数据
- `getProfileStats(user)` - 获取明文统计（连续天数、成就等）
- `isCompletedToday(user)` - 检查今天是否已记录

### WorkoutLog.sol

运动日志合约，记录详细的运动信息。

**主要方法：**
- `logWorkout(...)` - 记录加密的运动详情
- `getWorkout(user, workoutId)` - 获取运动记录
- `getUserWorkoutIds(user)` - 获取用户所有运动ID
- `getDailyOverview(user, day)` - 获取每日概览

### AchievementHub.sol

成就系统合约，管理用户成就解锁。

**主要方法：**
- `updateEligibility()` - 检查并更新可领取的成就
- `unlockAchievement(achievementType)` - 领取单个成就
- `unlockAllAchievements()` - 领取所有可用成就
- `getUserAchievementStatus(user)` - 获取用户成就状态

## 🎨 UI 特色

- **深色主题** - 现代化的深色运动风格
- **渐变配色** - 紫色到粉色的渐变色系
- **霓虹光效** - 动态的霓虹边框效果
- **流畅动画** - 使用 Framer Motion 实现的过渡动画
- **响应式设计** - 适配手机、平板、桌面端

## 🔐 隐私保护

所有敏感数据（评分、时长、强度、卡路里等）都使用 FHEVM 技术进行加密：

1. **客户端加密** - 数据在提交前在浏览器中加密
2. **链上加密存储** - 加密数据存储在区块链上
3. **选择性解密** - 只有数据所有者能解密查看
4. **计算隐私** - 可以对加密数据进行计算（如求和、平均）

## 📦 技术栈

### 合约端
- Solidity 0.8.24
- Hardhat
- FHEVM Solidity Library
- TypeChain

### 前端
- Next.js 15
- React 19
- TypeScript
- Tailwind CSS
- Framer Motion
- ethers.js v6
- FHEVM SDK

## 🌐 网络支持

- ✅ 本地 Hardhat 节点 (chainId: 31337)
- ✅ Sepolia 测试网 (chainId: 11155111)

## 📝 开发命令

### 合约

```bash
npm run compile      # 编译合约
npm run test         # 运行测试
npm run deploy:local # 部署到本地网络
npm run clean        # 清理编译文件
```

### 前端

```bash
npm run dev          # 启动开发服务器
npm run build        # 构建生产版本
npm run start        # 启动生产服务器
npm run genabi       # 生成 ABI 文件
```

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License

## 🔗 相关链接

- [FHEVM Documentation](https://docs.zama.ai/fhevm)
- [Zama](https://www.zama.ai/)
- [Hardhat](https://hardhat.org/)
- [Next.js](https://nextjs.org/)

---

**注意：** 这是一个演示项目，不要在生产环境中使用未经审计的智能合约。


