# 🚀 FitTracker 快速开始指南

本指南将帮助你在 5 分钟内运行 FitTracker 应用。

## 📋 前置要求

- ✅ Node.js 20+ 已安装
- ✅ MetaMask 浏览器扩展已安装
- ✅ 终端/命令行工具

## 🎯 步骤 1: 克隆并安装

```bash
# 进入项目目录
cd 饮食02/action

# 安装合约依赖
cd contracts
npm install

# 安装前端依赖
cd ../frontend
npm install
```

## 🔧 步骤 2: 启动本地区块链

**打开第一个终端窗口：**

```bash
cd contracts
npm run node
```

保持这个终端运行！你会看到类似输出：

```
Started HTTP and WebSocket JSON-RPC server at http://127.0.0.1:8545/
```

## 📦 步骤 3: 部署合约

**打开第二个终端窗口：**

```bash
cd contracts
npm run deploy:local
```

你会看到合约部署成功的消息：

```
FitScore contract deployed at: 0x5FbDB2315678afecb367f032d93F642f64180aa3
WorkoutLog contract deployed at: 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
AchievementHub contract deployed at: 0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0
```

## 🎨 步骤 4: 生成 ABI 并启动前端

**在第二个终端窗口：**

```bash
cd frontend
npm run genabi
npm run dev
```

打开浏览器访问：[http://localhost:3000](http://localhost:3000)

## 🦊 步骤 5: 配置 MetaMask

### 5.1 添加本地网络

1. 打开 MetaMask
2. 点击网络下拉菜单
3. 点击"添加网络" → "手动添加网络"
4. 填写以下信息：
   - **网络名称**: `Localhost 8545`
   - **RPC URL**: `http://localhost:8545`
   - **Chain ID**: `31337`
   - **货币符号**: `ETH`
5. 点击"保存"

### 5.2 导入测试账户

使用 Hardhat 提供的测试账户之一：

1. 在 MetaMask 中点击账户图标
2. 选择"导入账户"
3. 粘贴以下私钥（测试账户 #0）：
   ```
   0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
   ```
4. 点击"导入"

### 5.3 切换到本地网络

确保 MetaMask 已切换到 "Localhost 8545" 网络。

## 🎮 步骤 6: 开始使用

1. **连接钱包**
   - 在应用中点击"连接 MetaMask"
   - 批准连接请求

2. **记录健身评分**
   - 在主页滑动评分滑块
   - 点击"加密并记录评分"
   - 确认 MetaMask 交易

3. **记录运动详情**
   - 点击"记录运动"按钮
   - 填写运动信息
   - 提交并确认交易

4. **查看记录**
   - 点击"我的记录"
   - 点击"解密所有记录"查看详情

5. **领取成就**
   - 在主页底部点击"检查成就"
   - 领取可用的成就徽章

## 🐛 常见问题

### MetaMask 交易失败

**解决方案：** 重置账户 nonce
1. MetaMask → 设置 → 高级
2. 点击"重置账户"
3. 刷新页面

### 合约地址未找到

**解决方案：** 重新生成 ABI
```bash
cd frontend
npm run genabi
```

### FHEVM 未就绪

**解决方案：** 
1. 确保 Hardhat 节点正在运行
2. 检查 MetaMask 是否连接到正确的网络
3. 刷新页面

### 余额不足

**解决方案：** 确保使用的是 Hardhat 测试账户，它们预充值了 10000 ETH。

## 📸 预期效果

你应该能看到：

- ✅ 深色紫色渐变的主页
- ✅ 霓虹光效的卡片和按钮
- ✅ 健身评分滑块
- ✅ 运动统计面板
- ✅ 成就徽章系统

## 🎉 完成！

现在你可以：

- 📊 记录每日健身评分
- 💪 详细记录运动数据
- 🔐 体验加密数据存储
- 🏆 解锁成就徽章
- 🔓 解密并查看私密数据

## 📚 下一步

- 查看 [README.md](./README.md) 了解更多功能
- 阅读智能合约代码了解 FHEVM 工作原理
- 自定义 UI 主题和样式
- 部署到 Sepolia 测试网

---

**需要帮助？** 检查终端日志或浏览器控制台的错误信息。


