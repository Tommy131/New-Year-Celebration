# 禁言功能更新日志 - 2025-12-23

## 1. 实时更新修复
解决了自动禁言后管理面板不立即刷新的问题。
- **原因**：`chatService` 抛出 `AUTO_MUTED` 异常时，Socket Handler 未捕获并未触发广播。
- **修复**：`server/src/socket/handlers/chat.js` 现已捕获 `AUTO_MUTED` 错误并调用相关广播函数 (`broadcastUserList`, etc.)。

## 2. 禁言原因追踪
增加了记录和查看禁言原因的功能。

### 数据库变更
- `users` 表新增列 `mute_reason (TEXT)`。

### 后端变更
- `database.muteUser`：接受 `reason` 参数。
- `adminService.muteUser`：传递 `reason` 参数。
- `chatService.sendMessage`：在自动禁言时记录原因 "脏话违规自动禁言"。

### 前端变更
- `MutesTab.jsx`：在禁言用户卡片中显示禁言原因。

## 待办事项
- [ ] 前端：允许管理员在手动禁言时输入原因（当前默认为空）。
