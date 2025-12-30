# 🎊 一起云跨年! - 前端项目 (Frontend)

本项目是“一起云跨年”系统的 Web 前端，基于 React 19 + Vite + Tailwind CSS 4 构建。它提供了一个沉浸式的、高度交互的跨年体验空间，包含实时照片墙、在线聊天、祝福弹幕等核心功能。

---

## 🚀 项目核心特性

### 1. 交互式时光照片墙 (Interactive Photo Wall)
- **超大数字画布**：支持 4000x2500 像素的超大物理空间，可自由拖动浏览。
- **智能上传定位**：照片自动定位到屏幕中心，若有重叠则智能寻找空白位置。
- **流畅画布控制**：任意缩放比例下都可直接拖动画布，支持鼠标滚轮/缩放手势。
- **长按移动照片**：owner长按照片即可拖动移动，直观易用。
- **移动端优化**：点击照片显示功能栏，长按查看详情，交互清晰不遮挡。
- **完整功能栏**：包括查看、旋转、放大缩小、固定和删除等功能。
- **实时同步**：所有照片位置更新、新上传内容通过 Socket.io 进行全端实时同步。
- **照片资产保护**：通过 Base64 渲染与反调试技术，有效防止用户照片被非法采集。

### 2. 多重安全防护 (Security Guard)
- **反调试熔断**：一旦检测到非法打开开发者工具，系统将自动清空页面并进入安全锁定模式。
- **全站交互限制**：全局禁止右键菜单、文字选择、源码查看及图片直接拖放保存。
- **域名白名单**：生产环境下仅允许在授权域名内运行。

### 3. 品质细节与动画 (Premium UI/UX)
- **玻璃拟态设计 (Glassmorphism)**：大量采用 `backdrop-blur` 与半透明悬浮面板。
- **响应式适配**：针对手机、低 DPI 屏幕进行了专项优化，UI 元素可根据屏幕尺寸动态调整简化。
- **视觉反馈**：包含照片上传闪烁动画、骨架屏加载状态以及平滑的过渡效果。

---

## 🛠️ 项目环境要求

- **Node.js**: v18.0.0+ (推荐最新 LTS)
- **npm**: v9.0.0+ 或其他同类工具 (pnpm, yarn)
- **后端服务**: 本项目需要配套的 [后端服务器 (Server)](./server/README.md) 处于运行状态。

---

## 📦 搭建指南

### 1. 开发环境 (Development)

```bash
# 1. 安装依赖
npm install

# 2. 检查环境变量
# 如果后端未运行在默认的 3001 端口，请根据需要调整 src/services/socket.js 中的逻辑或设置环境变量

# 3. 启动开发服务器
npm run dev
```
访问地址一般为：`http://localhost:5173`。

### 2. 生产环境部署 (Production)

#### 第一步：构建静态资源
```bash
# 执行构建脚本
npm run build
```
构建完成后，会在根目录下生成 `dist/` 文件夹。

#### 第二步：部署静态服务
您可以选择任何静态资源 Web 服务器（如 Nginx, Apache）：

**Nginx 配置建议：**
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        root /var/www/new-year-celebration/dist;
        index index.html;
        # 兼容 SPA 路由（如有）
        try_files $uri $uri/ /index.html;
    }
}
```

---

## 📂 前端目录结构

```text
src/
├── components/
│   ├── ui/                 # 通用 UI 组件 (按钮、模态框、骨架屏)
│   │   ├── common/         # 高度复用的基础组件 (SecureImage, SecurityGuard)
│   │   └── effects/        # 视觉特效组件 (PhotoMemories)
│   └── features/           # 业务功能组件
│       └── photo-wall/     # 照片墙核心逻辑 (PhotoWall, CanvasZoom, hooks)
├── services/               # 网络请求与 Socket 通讯服务
├── hooks/                  # 全局自定义 Hook (Auth, Time, State)
├── utils/                  # 工具函数 (MD5计算、脏字过滤、网络检测)
├── styles/                 # Tailwind 配置与全局样式
└── App.jsx                 # 根组件与路由分发
```

---

## 📝 进阶开发说明

- **Socket 通讯**：服务端事件定义位于 `src/services/socket.js`。
- **样式方案**：本项目使用最新的 Tailwind CSS 4，部分底层样式定义在 `src/index.css`。
- **性能优化**：照片墙采用了懒加载机制，只有进入视口的照片才会进行 Base64 挂载，有效节省了初始渲染时的内存消耗。

---

祝您的 2025 跨年夜精彩非凡！✨
