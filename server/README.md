# 🎊 一起云跨年! - 后端服务器 (Backend)

本项目是基于 Node.js、Express 和 Socket.io 构建的实时通信后端，负责处理跨年时光墙的用户认证、照片上传、实时聊天、祝福墙以及管理员控制。

---

## 🚀 快速部署指南 (生产环境)

### 1. 环境准备
确保您的服务器已安装：
- **Node.js** (推荐 v18.0.0 或更高版本)
- **npm** (或 pnpm, yarn)
- **PM2** (推荐，用于进程守护)

### 2. 获取代码与安装依赖
```bash
# 复制后端目录到生产路径
cd /path/to/your/server
npm install --production
```

### 3. 配置环境变量
在项目根目录创建 `.env` 文件（参考 `.env.example`）：
```env
# 端口设置 (默认 3001)
PORT=3001

# 核心管理员配置
ROOT_ADMIN_USERNAME=admin
ROOT_ADMIN_EMAIL=admin@example.com
ROOT_ADMIN_PASSWORD=请修改为极高强度的密码

# 安全配置
JWT_SECRET=请修改为随机的长字符串 (推荐 32 位以上)
NODE_ENV=production
```

### 4. 目录权限
确保上传目录具有写入权：
```bash
mkdir -p uploads/photos
chmod -R 755 uploads
```

### 5. 启动服务
您可以直接使用 `npm` 脚本启动，或者使用新创建的配置文件：

**方式 A：使用配置文件（推荐）**
```bash
# 自动读取 ecosystem.config.cjs 配置并以生产模式运行
pm2 start ecosystem.config.cjs --env production
```

**方式 B：直接脚本启动**
```bash
pm2 start npm --name "countdown-server" -- run prod
```

### 💡 PM2 常用维护命令
部署成功后，您可能需要以下命令来管理服务：

| 功能 | 命令 |
| :--- | :--- |
| **查看服务状态** | `pm2 list` |
| **实时查看日志** | `pm2 logs countdown-server` |
| **重启服务** | `pm2 restart countdown-server` |
| **停止服务** | `pm2 stop countdown-server` |
| **资源监控 (CPU/内存)** | `pm2 monit` |
| **保存当前列表 (开机自启)** | `pm2 save` |

---

## 🛡️ 安全特性说明

本项目在设计时参考了工业级安全标准：
- **资源保护**：所有上传的照片通过受 JWT 保护的受控路由下发，杜绝静态资源滥用。
- **实时熔断**：集成反调试 (Anti-Debugger) 检测，配合 Socket.io 权限校验保护系统不被逆向。
- **内容治理**：内置实时脏字过滤引擎，支持管理员动态封禁、禁言及内容下架。
- **防护增强**：
    - 使用 `helmet` 配置高强度安全 HTTP 报文头。
    - 针对登录、注册、聊天实施了多层级的频率限制 (Rate Limiting)。
    - 使用 SHA-256 哈希比对实现文件秒传与去重，保护硬盘空间。

---

## 📂 项目结构概览

```text
server/
├── server.js               # 应用入口，全量中间件与核心路由
├── database.sqlite         # 数据持久化层 (SQLite，无需额外配置 DB 服务)
├── src/
│   ├── services/           # 核心业务逻辑 (Auth, Photo, Admin)
│   ├── socket/
│   │   ├── handlers/       # Socket.io 事件分类处理器
│   │   └── state.js        # 在线用户与会话管理
│   ├── utils/              # 通用工具类 (Logger, Security, Network)
│   └── database.js         # 数据库操作原子方法集 (DML/DDL)
├── uploads/
│   └── photos/             # 用户上传照片存储路径
└── logs/                   # 系统运行日志
```

---

## 🛠️ 管理员操作说明

1. **初始登录**：首次部署后，使用 `.env` 中配置的 `ROOT_ADMIN` 账号快速进入管理面板。
2. **数据自愈**：系统在每次启动时会自动同步数据库设置到内存限频器中。
3. **日志审计**：生产环境下的关键操作（封禁、设置变更）将自动记录在 `logs/` 目录下的每日日志文件中。

## 🌐 Nginx 反向代理配置

推荐使用 Nginx 作为入口，并配置 WebSocket 支持。以下是核心配置片段（详见根目录下的 `nginx.conf.example`）：

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    # 1. API 接口转发
    location /api/ {
        proxy_pass http://127.0.0.1:3001;
        client_max_body_size 10M; # 必须匹配后端照片上传限制
        proxy_set_header Host $host;
    }

    # 2. Socket.io 转发 (关键：支持 WebSocket 升级)
    location /socket.io/ {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "Upgrade";
        proxy_set_header Host $host;
        proxy_read_timeout 86400; # 防止意外断开
    }
}
```

---

祝您在 2025 跨年夜运行顺利！🎆
