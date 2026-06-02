# 校园二手教材交易平台

> 软件工程课程团队项目 · 微信小程序（演示版）  
> 让知识在校园里温暖流转 📚

---

## 📋 项目简介

一个面向高校学生的**校园二手教材交易微信小程序**，旨在为同学们提供便捷的教材买卖、笔记分享和学习资料交流平台。项目采用微信小程序原生框架开发，所有数据存储于本地 Storage，无需后端服务即可完整体验全部业务流程。

## 🛠️ 技术栈

| 层面 | 技术 |
|------|------|
| 框架 | 微信小程序原生框架 |
| 数据存储 | `wx.Storage` 系列 API（本地缓存） |
| 扫码 | `wx.scanCode`（ISBN 条形码识别） |
| 图片 | `wx.chooseImage`（本地临时路径） |
| 样式 | WXSS（Flex 布局） |

## ✨ 功能模块

### 核心交易流程

```
浏览商品 → 查看详情 → 出价还价 → 卖家确认 → 聊天沟通 → 交易完成 → 积分奖励
```

### 七大功能模块

| 模块 | 页面 | 功能描述 |
|------|------|----------|
| **用户系统** | 个人中心 | 模拟微信登录，编辑学校/专业/年级/昵称，积分展示 |
| **教材上架** | 发布页 | 书名/作者/ISBN 扫码识别/原价/售价/成色/图片（最多3张） |
| **商品浏览** | 首页 | 搜索、分类筛选（公共课/理工/文法/考研）、价格排序、同校优先 |
| **交易还价** | 详情页 + 还价管理 | 买家出价、卖家接受/拒绝、状态流转（pending→completed/rejected） |
| **聊天沟通** | 聊天页 | 基于交易的消息列表，发送文本消息，模拟对方自动回复 |
| **学习社区** | 社区页 | 笔记分享 + 资料专区双 Tab，发帖/点赞/评论，积分下载资料 |
| **系统功能** | 个人中心 | 举报商品/用户、意见反馈、重置演示数据、隐私协议 |

### 积分规则

| 行为 | 积分 |
|------|------|
| 发布一本教材 | **+10** |
| 完成一笔交易 | **+20**（买卖双方各得） |
| 发布社区笔记 | **+5** |
| 下载资料 | 扣除发布者设置的积分 |

## 📂 项目结构

```
Second-hand_book_trading_platform/
│
├── app.js                    # 全局入口，onLaunch 时初始化演示数据
├── app.json                  # 全局配置，TabBar（首页/社区/个人中心）
├── app.wxss                  # 全局样式（卡片/按钮/标签/工具类）
├── sitemap.json              # 站点地图
│
├── utils/
│   └── storage.js            # 存储工具模块
│       ├── 通用读写（getData / setData）
│       ├── 用户操作（getUser / saveUser）
│       ├── 教材操作（getBooks / addBook / getBookById / updateBookStatus）
│       ├── 交易操作（createTransaction / updateTransactionStatus / addMessage）
│       ├── 社区操作（getPosts / addPost / toggleLike / addComment）
│       ├── 积分操作（addCredits / deductCredits / getCredits）
│       ├── 举报反馈（addReport / addFeedback）
│       └── 重置数据（clearAllData）
│
├── images/
│   └── README.md             # TabBar 图标说明（需手动添加6个PNG图标）
│
└── pages/
    ├── index/                # 首页 — 商品列表
    │   ├── index.js          # 搜索/分类筛选/排序/下拉刷新
    │   ├── index.wxml        # 搜索栏 + 分类Tab + 商品卡片列表
    │   ├── index.wxss        # 首页样式
    │   └── index.json        # 页面配置（下拉刷新）
    │
    ├── publish/              # 发布教材页
    │   ├── publish.js        # 表单输入/ISBN扫码模拟/图片选择/提交校验
    │   ├── publish.wxml      # 扫码区 + 表单 + 成色选择 + 图片选择
    │   ├── publish.wxss      # 发布页样式
    │   └── publish.json      # 自定义导航栏
    │
    ├── detail/               # 教材详情页
    │   ├── detail.js         # 详情加载/卖家信息/报价弹窗/举报
    │   ├── detail.wxml       # 大图区 + 价格信息 + 卖家卡片 + 操作栏
    │   ├── detail.wxss       # 详情页样式
    │   └── publish.json      # 自定义导航栏
    │
    ├── bargain/              # 交易管理页
    │   ├── bargain.js        # 双Tab（收到的还价/发出的还价）+ 接受/拒绝/模拟完成
    │   ├── bargain.wxml      # Tab切换 + 交易卡片列表 + 操作按钮
    │   ├── bargain.wxss      # 交易管理样式
    │   └── bargain.json      # 自定义导航栏
    │
    ├── chat/                 # 聊天页
    │   ├── chat.js           # 消息加载/发送/模拟自动回复/下拉刷新
    │   ├── chat.wxml         # 顶栏 + 交易信息条 + 气泡列表 + 输入栏
    │   ├── chat.wxss         # 聊天样式
    │   └── chat.json         # 自定义导航栏+下拉刷新
    │
    ├── community/            # 社区页
    │   ├── community.js      # 双Tab（笔记/资料）+ 发帖/点赞/评论/积分下载
    │   ├── community.wxml    # 页面框架 + 帖子列表 + 发帖/评论双弹窗
    │   ├── community.wxss    # 社区样式
    │   └── community.json    # 自定义导航栏+下拉刷新
    │
    └── profile/              # 个人中心
        ├── profile.js        # 用户信息编辑/交易管理/模拟交易/反馈/重置/隐私
        ├── profile.wxml      # 用户卡片 + 积分 + 菜单列表 + 编辑/反馈弹窗
        ├── profile.wxss      # 个人中心样式
        └── profile.json      # 自定义导航栏
```

## 💾 数据存储设计

所有数据以 Key-Value 形式存储在本地 Storage 中，Key 和数据结构如下：

### `user` — 当前登录用户
```json
{
  "openId": "demo_user_001",
  "nickName": "测试小明",
  "avatarUrl": "",
  "school": "S大学",
  "major": "计算机科学与技术",
  "grade": "大三",
  "credits": 100
}
```

### `books` — 教材列表
```json
[{
  "id": "book_xxx",
  "userId": "demo_user_001",
  "title": "高等数学（同济七版）上册",
  "author": "同济大学数学系",
  "isbn": "9787040396638",
  "price": 15.0,
  "originalPrice": 42.0,
  "condition": "9成新",
  "images": [],
  "status": "available",
  "createTime": 1700000000000
}]
```
> `status` 取值：`available`（在售）| `pending`（交易中）| `sold`（已售出）

### `transactions` — 交易记录
```json
[{
  "id": "tx_xxx",
  "bookId": "book_xxx",
  "buyerId": "demo_user_001",
  "sellerId": "demo_user_002",
  "offerPrice": 25.0,
  "status": "pending",
  "messages": [
    { "senderId": "demo_user_001", "content": "你好，书还在吗？", "time": 1700000000000 }
  ]
}]
```
> `status` 取值：`pending`（待处理）| `accepted`（已接受）| `rejected`（已拒绝）| `completed`（已完成）

### `posts` — 社区帖子
```json
[{
  "id": "post_xxx",
  "userId": "demo_user_001",
  "type": "note",
  "title": "高数期末复习重点总结",
  "content": "...",
  "images": [],
  "fileUrl": "",
  "creditsRequired": 0,
  "likes": 12,
  "comments": [{ "userId": "...", "content": "...", "time": 1700000000000 }],
  "createTime": 1700000000000
}]
```
> `type` 取值：`note`（笔记分享）| `material`（资料专区）

### `reports` / `feedbacks` — 举报与反馈
```json
[{ "id": "rpt_xxx", "type": "book", "targetId": "...", "reason": "虚假信息", "userId": "...", "createTime": 1700000000000 }]
```

## 🚀 快速开始

### 前置条件
1. 下载并安装 [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
2. 注册微信小程序 AppID（测试可用"测试号"）

### 运行步骤
```bash
# 1. 克隆或下载项目
git clone <仓库地址>
cd Second-hand_book_trading_platform

# 2. 添加 TabBar 图标
# 在 images/ 目录下放置6个 PNG 图标文件（81×81px）：
#   tab-home.png / tab-home-active.png
#   tab-community.png / tab-community-active.png
#   tab-profile.png / tab-profile-active.png
# 详见 images/README.md

# 3. 用微信开发者工具打开项目目录

# 4. 选择"测试号"或填入 AppID，点击"编译"
```

### 体验流程
1. 打开小程序 → 首页展示6本演示教材
2. 点击教材 → 进入详情页 → 点击「我想要」→ 输入报价
3. 切换到「个人中心」→「我的交易」→ 查看收到的还价 → 接受/拒绝
4. 切换到「社区」→ 浏览笔记 → 点赞/评论/下载资料
5. 点击首页右下角「+」→ 发布自己的闲置教材

## 📝 演示数据

首次启动时自动初始化以下数据：

| 数据 | 数量 | 说明 |
|------|------|------|
| 用户 | 1 个 | 测试小明 / S大学 / 计科 / 大三 / 100 积分 |
| 教材 | 6 本 | 高数/C++/大物/线代/数据结构/考研英语 |
| 交易 | 1 笔 | pending 状态，含 2 条聊天消息 |
| 帖子 | 3 条 | 2 篇笔记 + 1 个收费资料（5积分） |

可在「个人中心 → 重置演示数据」一键恢复到初始状态。

## ⚠️ 项目边界与限制

本项目为**课程演示版本**，以下功能做了简化处理：

| 限制项 | 说明 |
|--------|------|
| 用户认证 | 不使用真实 `wx.login` 后端验证，所有操作视为当前用户 |
| 数据持久化 | 仅本地 Storage，清除缓存后数据丢失 |
| 即时通讯 | 不接入 WebSocket，消息通过轮询刷新实现 |
| 图片上传 | 仅存本地临时路径，不上传任何服务器 |
| 支付功能 | 不涉及真实支付 |
| ISBN 查询 | 本地模拟数据匹配，不调用外部 API |

## 📄 License

本项目为软件工程课程团队作业，仅供学习和演示使用。

---

> 🤖 Generated as a WeChat Mini Program course project
