# 安全加固与认证系统升级总结

时间: 2025/12/23/7:40~8:43

本项目近期进行了一次重大的安全架构升级。本次更新显著提高了系统的防御能力，修复了认证状态同步的 Bug，并引入了行业标准的加密与会话管理机制。

## 1. 核心安全升级

### 1.1 密码存储：从 PBKDF2 到 BCrypt
*   **旧方案**：使用 PBKDF2 和静态盐值。
*   **新方案**：使用 `bcryptjs` (12 rounds)。
*   **优势**：BCrypt 自带随机盐值，且计算开销可调，能有效抵护彩虹表和高性能暴力破解攻击。

### 1.2 会话管理：无状态 JWT (JSON Web Token)
为了消除前端存储明文密码的安全隐患，系统全面迁移至 JWT：
*   **后端**：验证成功后签发有效期为 7 天的 JWT。
*   **前端**：移除了 `localStorage` 中的 `password` 字段，改为存储加密 Token。
*   **静默重连**：实现了 `login_with_token` 事件，支持刷新页面后自动恢复身份。

### 1.3 深度防御：速率限制 (Rate Limiting)
针对不同业务场景实现了分级速率限制：
*   **注册**：极其严格（限制恶意刷票/占号）。
*   **登录**：严格（防御暴力破解）。
*   **聊天/许愿**：中等（防御 Spam 刷屏和垃圾数据充斥）。

### 1.4 输入洗涤与长度限制
*   **颜色截断与校验**：防止通过自定义 CSS 颜色进行 XSS 注入或 UI 整体破坏。
*   **消息截断**：后端强行截断过长文本（500字/200字），防范内存溢出与恶意拖慢 UI。

### 1.5 网络与请求头安全
*   **CORS 策略**：收紧 Socket.io 的 `origin` 许可。
*   **Helmet 保护**：引入 `helmet` 中间件，自动设置安全相关的 HTTP 响应头。
*   **Payload 限制**：设置 Socket.io 缓冲区上限（5MB），防止大数据包 DoS。

---

## 2. 认证状态同步 Bug 修复 (重要)

### 问题描述
用户在手动输入数据登录后，后端显示成功，但前端 UI 有时无法跳转，或在刷新后登录状态失效。

### 错误示例 (代码演化过程)
**❌ 造成 Bug 的原因：**
```javascript
// useAuth.js 初始化时
useEffect(() => {
  const data = JSON.parse(localStorage.getItem('userAuth'));
  if (data.username && data.password) { // <-- 错误！
    // 因为安全性升级，不再存储 password，这里 data.password 为 undefined
    // 导致发送了一个错误的登录请求，晚于手动登录到达后端
    // 触发 login_error，将刚刚成功的 isLoggedIn 设置回 false
    socket.emit('login', { identifier: data.username, password: data.password });
  }
}, []);
```

### 正确方案
**✅ 修复后的逻辑：**
```javascript
// 只依赖 Token 进行自动重连，彻底消除 password 竞争
useEffect(() => {
  const data = JSON.parse(localStorage.getItem('userAuth'));
  if (data.token) {
    socketEventManager.emit(SOCKET_EVENTS.LOGIN_WITH_TOKEN, { token: data.token });
  }
}, []);

// 配合 useMemo 确保事件处理器永远是最新的
const authEventHandlers = useMemo(() => ({
  [SOCKET_EVENTS.LOGIN_SUCCESS]: (data) => {
    setIsLoggedIn(true);
    saveAuthData(data); // 内部现在只存 token
  }
}), [saveAuthData]);
```

---

## 3. 开发者环境配置建议

为了发挥安全加固的效果，请在后端 `.env` 文件中设置以下关键变量：

```env
# 必填：用于签名并加密 Token
JWT_SECRET=your_very_random_long_secret_key

# 建议：修改默认管理员密码（默认为 admin123）
ROOT_ADMIN_PASSWORD=YourCustomStrongPassword

# 生产环境标识
NODE_ENV=production
```

## 4. 依赖项变更
项目新增了以下核心安全库，需确保已通过 npm 安装：
*   `bcryptjs`：密码加密。
*   `jsonwebtoken`：会话管理。
*   `helmet`：HTTP 头加固。
