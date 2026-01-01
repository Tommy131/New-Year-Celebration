# 🎊 一起云跨年! - 新年庆典前端项目

[ENGLISH Version](README_EN.md)

<div align="center">

![主界面预览](.github/images/main_page.png)

**一个沉浸式的、高度交互的云端跨年体验平台**

基于 React 19 + Vite + Tailwind CSS 4 + Socket.io 构建

[功能特性](#-核心功能特性) • [快速开始](#-快速开始) • [项目架构](#-项目架构) • [开发文档](#-开发文档)

</div>

---

## 📖 项目简介

"一起云跨年"是一个功能完整的实时互动 Web 应用，专为跨年庆典打造。它集成了实时照片墙、在线聊天、祝福弹幕、音乐播放器、倒计时特效等多种功能，为用户提供一个充满仪式感的云端跨年体验空间。

### ✨ 技术栈

- **前端框架**: React 19.2.0
- **构建工具**: Vite 7.2.4
- **样式方案**: Tailwind CSS 4.1.18
- **实时通信**: Socket.io Client 4.8.1
- **UI 组件**: Lucide React (图标库)
- **特效库**: Canvas Confetti
- **其他**: Bad Words (内容过滤), UUID (唯一标识)

---

## 🎯 核心功能特性

### 1. 📸 交互式时光照片墙

![照片墙界面](.github/images/photo-wall.png)

照片墙是本项目的核心功能之一，提供了一个超大的数字画布空间，让用户可以自由上传、浏览和管理照片。

**核心特性：**
- ✅ **超大数字画布**: 4000x2500 像素的物理空间，支持自由拖动和缩放
- ✅ **智能定位系统**: 照片自动定位到点击位置，智能避让重叠区域
- ✅ **流畅交互体验**: 支持鼠标滚轮缩放、触摸手势、拖拽移动
- ✅ **完整管理功能**: 查看详情、旋转、缩放、固定、删除等操作
- ✅ **实时同步**: 基于 WebSocket 的全端实时数据同步
- ✅ **MD5 去重**: 防止重复照片上传，优化存储空间
- ✅ **安全保护**: Base64 渲染 + 反调试技术，保护用户隐私

**照片墙使用教程：**

![照片墙教程](.github/images/photo-wall-tutorial.png)

### 2. 💬 实时聊天与祝福系统

- **实时消息**: 基于 WebSocket 的即时通讯，支持文字、表情
- **祝福弹幕**: 新年祝福以弹幕形式展示，营造节日氛围
- **内容审核**: 集成脏字过滤系统，自动屏蔽不当内容
- **用户标识**: 彩色用户名、角色徽章，清晰的身份识别
- **历史记录**: 自动加载历史消息和祝福，刷新不丢失

### 3. ⏰ 精准倒计时系统

- **毫秒级精度**: 基于物理时间戳的精准倒计时
- **多时区支持**: 自动适配全球不同时区
- **翻页时钟**: 经典的翻页式数字显示，支持响应式缩放
- **倒计时特效**:
  - 最后 50 秒心跳音效
  - 最后 10 秒人声倒数
  - 跨年瞬间烟花特效
- **新年庆祝**: 跨年后一小时内持续播放庆祝动画

### 4. 🎵 音乐播放器

![音乐播放器](.github/images/music-player.png)

- **播放列表管理**: 支持多首歌曲切换
- **播放控制**: 播放/暂停、上一曲/下一曲、进度条拖动
- **音量控制**: 独立音量调节，支持静音
- **视觉反馈**: 播放状态动画、进度可视化
- **移动端适配**: 响应式设计，触摸友好

### 5. 🎆 视觉特效系统

- **烟花引擎 2.0**: 重构的物理碰撞与粒子衰减模型
  - 双层圆环爆炸
  - 喷薄式烟花
  - 经典星形爆炸
- **新年特效**: "2026 / 跨年快乐" 全屏祝福动画
- **照片回忆**: 随机展示历史照片的淡入淡出效果
- **粒子背景**: 3D 星空景深效果
- **登录庆祝**: 纸屑炮效果 + 音效反馈

### 6. 🛡️ 安全防护系统

- **反调试熔断**: 检测开发者工具，自动锁定页面
- **全站交互限制**: 禁止右键、文字选择、图片拖放
- **域名白名单**: 生产环境域名验证
- **内容审核**: 自动过滤敏感词汇
- **IP 封禁**: 防止恶意用户注册和访问
- **CSRF 保护**: 跨站请求伪造防护

### 7. 👨‍💼 管理后台

![管理面板](.github/images/admin-panel.png)

**管理员功能：**
- 📊 **实时监控**: 在线用户数、系统状态
- 👥 **用户管理**: 查看用户列表、角色分配、封禁操作
- 📝 **内容审核**: 照片审核、消息管理、违规处理
- ⚙️ **系统配置**: 全局设置、功能开关
- 📋 **审计日志**: 完整的操作记录追踪

### 8. 🧪 开发者工具

![测试面板](.github/images/test-panel.png)

**测试面板功能：**
- ⏱️ **倒计时模拟**: 快速跳转到新年前任意时刻
- 🎬 **特效测试**: 一键触发各种视觉特效
- 🔧 **状态重置**: 快速重置应用状态
- 📊 **实时调试**: 查看当前时间、连接状态等信息

---

## 🚀 快速开始

### 环境要求

- **Node.js**: v18.0.0+ (推荐 LTS 版本)
- **npm**: v9.0.0+ 或 pnpm/yarn
- **后端服务**: 需要配套的后端服务器运行中

### 安装步骤

```bash
# 1. 克隆项目
git clone https://github.com/Tommy131/New-Year-Celebration.git new-year-celebration
cd new-year-celebration

# 2. 安装依赖
npm install

# 3. 配置环境变量（可选）
# 如果后端不在默认的 3001 端口，请修改 src/api.config.js

# 4. 启动开发服务器
npm run dev
```

访问地址：`http://localhost:5173`

### 生产环境部署

```bash
# 1. 构建生产版本
npm run build

# 2. 预览构建结果（可选）
npm run preview
```

构建产物位于 `dist/` 目录，可部署到任何静态文件服务器。

**Nginx 配置示例：**

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    root /var/www/new-year-celebration/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # 启用 Gzip 压缩
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
}
```

---

## 📂 项目架构

### 目录结构

```
new-year-celebration/
├── .github/
│   └── images/              # 项目截图和示例图片
├── docs/                    # 详细文档
│   ├── refactor/           # 重构文档
│   ├── photo-wall-refactor/ # 照片墙架构文档
│   └── *.md                # 各类功能文档
├── public/                  # 静态资源
├── src/
│   ├── components/
│   │   ├── app/            # 应用级组件
│   │   │   ├── AppShell.jsx         # 主应用外壳
│   │   │   ├── AuthPage.jsx         # 认证页面
│   │   │   ├── BackgroundLayer.jsx  # 背景层
│   │   │   └── FloatingActionMenu.jsx # 浮动菜单
│   │   ├── features/       # 功能组件
│   │   │   ├── admin/      # 管理后台
│   │   │   ├── auth/       # 认证相关
│   │   │   ├── chat/       # 聊天系统
│   │   │   ├── music-player/ # 音乐播放器
│   │   │   ├── photo-wall/ # 照片墙
│   │   │   ├── test-panel/ # 测试面板
│   │   │   └── wish/       # 祝福系统
│   │   ├── layouts/        # 布局组件
│   │   └── ui/             # UI 组件
│   │       ├── clock/      # 时钟组件
│   │       ├── common/     # 通用组件
│   │       └── effects/    # 特效组件
│   ├── contexts/           # React Context
│   │   └── AuthContext.jsx # 认证上下文
│   ├── hooks/              # 自定义 Hooks
│   │   ├── app/           # 应用级 Hooks
│   │   ├── useAuth.js     # 认证 Hook
│   │   ├── useTime.js     # 时间 Hook
│   │   ├── useSound.js    # 音效 Hook
│   │   └── ...
│   ├── services/           # 服务层
│   │   ├── socket.js      # WebSocket 服务
│   │   ├── photoService.js # 照片服务
│   │   └── ...
│   ├── utils/              # 工具函数
│   │   ├── logger.js      # 日志工具
│   │   ├── profanityFilter.js # 内容过滤
│   │   ├── md5.js         # MD5 计算
│   │   └── ...
│   ├── styles/             # 样式文件
│   │   └── animations.css # 动画样式
│   ├── App.jsx             # 根组件
│   ├── main.jsx            # 入口文件
│   └── api.config.js       # API 配置
├── CHANGE_LOG.md           # 变更日志
├── TODOLIST.md             # 开发计划
├── package.json
├── vite.config.js
└── README.md
```

### 核心架构设计

#### 1. 组件分层架构

```
App (根组件)
├── SecurityGuard (安全防护)
├── MusicPlayer (音乐播放器)
├── Modal (全局通知)
├── ConnectionLostScreen (断线提示)
├── ConnectionRestoredScreen (恢复提示)
└── AuthPage / AppShell (路由分发)
    └── AppShell (主应用)
        ├── Header (顶部导航)
        ├── BackgroundLayer (背景层)
        ├── FlipClock / Countdown (时钟)
        ├── HackerCountdown (黑客倒计时)
        ├── PhotoWall (照片墙)
        ├── ChatPanel (聊天面板)
        ├── WishPanel (祝福面板)
        ├── AdminPanel (管理面板)
        ├── TestPanel (测试面板)
        ├── FloatingActionMenu (浮动菜单)
        └── Effects (各类特效)
```

#### 2. 状态管理

- **AuthContext**: 全局认证状态、用户信息、权限管理
- **Custom Hooks**: 各功能模块的独立状态管理
- **Local State**: 组件内部状态

#### 3. 通信机制

- **WebSocket (Socket.io)**: 实时双向通信
  - 聊天消息
  - 祝福弹幕
  - 照片同步
  - 用户状态
  - 管理操作
- **HTTP API**: 文件上传、配置获取
- **Event Bus**: 组件间事件通信

---

## 🎨 UI/UX 设计特点

### 视觉设计

- **玻璃拟态 (Glassmorphism)**: 大量使用 `backdrop-blur` 和半透明效果
- **渐变色彩**: 丰富的渐变背景和文字效果
- **动画过渡**: 平滑的页面切换和元素动画
- **响应式设计**: 完美适配桌面端和移动端

### 交互设计

- **即时反馈**: 所有操作都有视觉和音效反馈
- **手势支持**: 移动端触摸手势优化
- **键盘快捷键**: 提升桌面端操作效率
- **无障碍**: 语义化 HTML，支持屏幕阅读器

### 性能优化

- **懒加载**: 照片和组件按需加载
- **虚拟滚动**: 大列表性能优化
- **防抖节流**: 高频事件优化
- **代码分割**: 路由级别的代码分割

---

## 🔧 开发文档

### Socket 事件列表

详见 `src/services/socket.js`，主要事件包括：

**客户端发送：**
- `send_message` - 发送聊天消息
- `send_wish` - 发送祝福
- `upload_photo` - 上传照片
- `update_photo` - 更新照片信息
- `delete_photo` - 删除照片

**服务端推送：**
- `new_message` - 新消息通知
- `new_wish` - 新祝福通知
- `photo_uploaded` - 照片上传成功
- `photo_updated` - 照片更新通知
- `photo_deleted` - 照片删除通知
- `user_joined` / `user_left` - 用户进出

### 自定义 Hooks

- `useAuth()` - 认证和用户管理
- `useTime()` - 时间和倒计时
- `useSound()` - 音效播放
- `useMessages()` - 聊天消息
- `useWishes()` - 祝福管理
- `useOnlineCount()` - 在线人数
- `usePhotoWall()` - 照片墙逻辑

### 样式系统

本项目使用 **Tailwind CSS 4**，配置文件：`src/index.css`

**自定义动画：** `src/styles/animations.css`

**主题色彩：**
- 主色调: 红色系 (跨年主题)
- 辅助色: 金色、橙色
- 中性色: 白色、灰色系

---

## 📚 相关文档

### 功能文档
- [照片墙架构指南](docs/photo-wall-refactor/photowall-architecture-guide.md)
- [倒计时功能](docs/EPIC_COUNTDOWN_FEATURE.md)
- [新年特效](docs/NEW_YEAR_FEATURES.md)
- [时区支持](docs/TIMEZONE_NEW_YEAR_FEATURE.md)

### 重构文档
- [组件组织规范](docs/refactor/COMPONENT_ORGANIZATION.md)
- [重构报告](docs/refactor/REFACTORING_REPORT.md)
- [快速参考](docs/refactor/QUICK_REFERENCE.md)

### 修复文档
- [历史消息修复](docs/HISTORY_MESSAGES_FIX.md)
- [倒计时修复](docs/COUNTDOWN_FIXES.md)
- [Bug 修复总结](docs/BUG_FIX_SUMMARY.md)

### 安全文档
- [安全增强总结](docs/SECURITY_ENHANCEMENT_SUMMARY.md)
- [自动禁言功能](docs/PROFANITY_AUTO_MUTE_BACKEND_TODO.md)

---

## 🗓️ 开发路线图

详见 [TODOLIST.md](TODOLIST.md)

**已完成：**
- ✅ 核心功能实现
- ✅ 照片墙系统
- ✅ 实时通讯
- ✅ 安全防护
- ✅ 管理后台
- ✅ 移动端适配

**进行中：**
- 🔄 性能优化
- 🔄 用户体验提升

**计划中：**
- 📋 礼物系统
- 📋 游戏中心
- 📋 深度情感交互
- 📋 性能监控仪表盘

---

## 📄 变更日志

详见 [CHANGE_LOG.md](CHANGE_LOG.md)

**最新版本**: v1.0.0-beta
**最后更新**: 2026-01-01
**项目状态**: 🟢 活跃开发中

---

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

### 开发流程

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

### 代码规范

- 遵循 ESLint 配置
- 使用 Prettier 格式化代码
- 组件命名使用 PascalCase
- 文件命名使用 camelCase
- 提交信息遵循 Conventional Commits

---

## 📜 许可证 (License)

本项目采用 **[Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International](https://creativecommons.org/licenses/by-nc-sa/4.0/) (CC BY-NC-SA 4.0)** 许可证。

**主要条款：**
- 🚫 **禁止商用 (Non-Commercial)**：您不得将本作品及其衍生版本用于商业目的或牟利。
- 👤 **署名 (Attribution)**：您必须给出适当的署名，提供指向本许可协议的链接，同时标明是否对本作品作了修改。
- 🔄 **相同方式共享 (ShareAlike)**：如果您再混合、转换本作品，或基于本作品进行创作，您必须基于与原先许可协议相同的许可协议分发您贡献的作品。

---

## 🤝 贡献指南

感谢所有为这个项目做出贡献的朋友和AI！

**祝您的 2026 跨年夜精彩非凡！** ✨🎆🎉

---

## 🎊 致谢

感谢所有为这个项目做出贡献的朋友和AI！

**祝您的 2026 跨年夜精彩非凡！** ✨🎆🎉

---

<div align="center">

Made with ❤️ for New Year Celebration

[返回顶部](#-一起云跨年---新年庆典前端项目)

</div>
