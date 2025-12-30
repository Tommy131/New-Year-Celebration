# 📋 项目变更日志 (CHANGE LOG)

> **一起云跨年** - 完整开发历程记录
> 本文档按时间顺序记录了项目从初始构建到当前状态的所有重要变更、功能迭代和优化工作。

---

## 📅 2025年12月22日 - 项目初期建设

### 2025-12-22: UI 组件重构
**会话**: `cb5ed728-1c32-4db0-86af-89e44aa32479`
**相关文档**:
- `docs/refactor/COMPONENT_ORGANIZATION.md`
- `docs/refactor/REFACTORING_REPORT.md`
- `docs/refactor/REFACTORING_EXAMPLES.md`
- `docs/refactor/QUICK_REFERENCE.md`
- `docs/refactor/APP_IMPORT_UPDATE_GUIDE.md`
- `docs/refactor/PROJECT_PROGRESS.md`
- `docs/refactor/FINAL_SUMMARY.md`

#### 主要变更
- 系统性重构和迁移现有组件到 `src/components/ui/common` 目录
- 重构组件列表：
  - `ConnectionStatus.jsx`
  - `Modal.jsx`
  - `Button.jsx`
  - `RoleBadge.jsx`
  - `StatusIndicator.jsx`
- 集成新的工具函数和通用组件
- 建立新的组件分类系统

#### 技术细节
- 引入 `classNames` 工具函数
- 统一组件导入导出规范
- 减少代码冗余，提高可维护性
- 建立清晰的组件层级结构

#### 组件分类体系
```
src/components/
├── ui/
│   ├── common/      # 高度复用的基础组件
│   └── effects/     # 视觉特效组件
└── features/        # 业务功能组件
```

---

## 📅 2025年12月23日 - 功能完善与优化

### 2025-12-23 凌晨: 管理面板重构
**会话**: `e7e17738-f356-4dec-9564-a3dbbf4c12fc`
**相关文档**: `docs/refactor/ADMINPANEL_REFACTORING_REPORT.md`

#### 主要变更
- 移除管理面板中的遗留游戏策略设置
- 清理 `AdminPanel.jsx` 组件
- 移除 'game' 标签页按钮及相关内容
- 删除 `localSettings` 状态及相关逻辑
- 确保游戏设置按房间管理而非全局管理

#### 技术细节
- 简化管理面板界面
- 优化设置管理逻辑
- 提高代码可读性

---

### 2025-12-23 早晨: 游戏聊天隔离修复
**会话**: `36c90f0e-778c-41aa-9e0e-762fdab2f7e4`

#### 主要变更
- 确保游戏房间内的消息不显示在全局聊天中
- 修改聊天处理逻辑，根据 `roomId` 正确过滤消息

#### 技术细节
- 优化消息路由逻辑
- 实现房间级别的消息隔离

---

### 2025-12-23 早晨: 游戏代码清理
**会话**: `b99934ad-5052-4fde-b619-d1aa57400165`

#### 主要变更
- 移除项目中所有剩余的游戏相关代码
- 删除注释掉的代码和未使用的导入
- 清理游戏功能的所有残留引用

#### 技术细节
- 完成游戏解耦的最终清理
- 减少代码库体积
- 提高代码整洁度

---

### 2025-12-23 早晨: IP 封禁注册实现
**会话**: `e8c29d20-8322-41f0-905b-3cd995812aa6`

#### 主要变更
- 增强安全性，防止被封禁 IP 注册新账户
- 实现数据库函数统计每个 IP 的封禁账户数
- 通过全局设置配置最大封禁账户数（默认 3）
- 当 IP 超过限制时阻止新账户创建

#### 技术细节
- 添加 IP 封禁计数功能
- 实现可配置的封禁阈值
- 提升系统安全防护能力

---

### 2025-12-23 早晨: 测试面板与倒计时重构
**会话**: `e112e509-2aee-4648-80f0-5d743639821a`
**相关文档**: `docs/COUNTDOWN_FIXES.md`

#### 主要变更
- 重构 `TestPanel` 组件到专用目录 `src/components/features/test-panel`
- 提取子组件和配置
- 增强功能：添加模拟新年倒计时按钮
- 更新 `useTime` hook 支持倒计时模拟

#### 技术细节
- 改进测试工具的可用性
- 支持开发时快速测试倒计时效果
- 优化组件结构

---

### 2025-12-23 早晨: 聊天与祝福修复
**会话**: `29c9a70e-2d91-4e9d-b529-fd07cba54ab2`
**相关文档**: `docs/HISTORY_MESSAGES_FIX.md`

#### 主要变更
- 修复聊天和祝福历史记录无法检索的 bug
- 确保 `initial_messages` 和 `initial_wishes` socket 事件正确定义和发送
- 刷新时正确加载历史消息和祝福

#### 技术细节
- 添加后端处理器处理 `get_messages` 和 `get_wishes` 事件
- 确保前后端使用一致的事件名称和数据格式
- 修复数据同步问题

---

### 2025-12-23 早晨: 连接状态反馈
**会话**: `a58badca-f8f6-43d3-b7d9-f9cd823dbe9d`

#### 主要变更
- 提供清晰的服务器连接状态视觉反馈
- WebSocket 连接中断时显示"连接丢失"屏幕
- 连接恢复后显示"连接已恢复"屏幕（3秒）
- 在 `useAuth` hook 和 `App.jsx` 中正确管理连接状态

#### 技术细节
- 实现连接状态监控
- 添加动画和消息提示
- 改善弱网环境下的用户体验

---

### 2025-12-23 上午: 音效优化
**会话**: `69d0441a-f405-4e94-b808-3edc97668c62`

#### 主要变更
- 修复损坏的音效链接（`KEYWORD`、`FIREWORKS`、`NEW_YEAR`、`CHIME`）
- 实现新的消息音效：微妙的"pop"声
- 添加倒计时计时器音效：
  - 最后 50 秒的心跳声
  - 最后 10 秒的人声倒数（10 到 0）

#### 技术细节
- 调查并解决音效加载失败问题
- 创建更友好的消息提示音
- 增强倒计时的沉浸感

---

### 2025-12-23 上午: 音乐播放器组件重构
**会话**: `59c85e21-52a3-4e95-b248-33d754941f61`

#### 主要变更
- 重构 `MusicPlayer.jsx` 组件以提高可维护性
- 将组件分解为更小、更易管理的部分
- 将重构后的组件集成到当前项目

#### 技术细节
- 模块化音乐播放器代码
- 提高代码可读性
- 便于后续功能扩展

---

### 2025-12-23 上午: 防止重复照片上传
**会话**: `0b670e89-47f6-4bc5-8d5d-ea9aca695178`

#### 主要变更
- 实现 MD5 校验和机制防止重复照片上传
- 修改服务端（数据库架构、上传 API、socket 处理器）
- 修改客户端（照片上传服务）
- 计算、存储和比较 MD5 哈希值
- 确保相同图片不被多次保存

#### 技术细节
- 优化存储空间使用
- 防止冗余数据
- 提升系统效率

---

### 2025-12-23 下午: 照片上传动画
**会话**: `b8b356b6-89f0-483b-bf49-87b58e3fa9a8`

#### 主要变更
- 实现新的照片上传动画效果
- **相机闪光效果**：上传照片时显示闪光效果
- **宝丽来滑入动画**：新上传的照片从底部滑入，如同打印效果
- **音效**：添加"相机快门"音效

#### 技术细节
- 模拟真实相机拍照体验
- 增强用户交互反馈
- 提升视觉吸引力

---

### 2025-12-23 晚上: PhotoWall 移动端布局优化
**会话**: `05b83afd-a85d-451e-a944-449ef8e23b86`
**相关文档**:
- `.agent/mobile-optimization-report.md`
- `.agent/photowall-mobile-optimization.md`

#### 主要变更
- 全面增强应用 UI/UX，重点改善响应式设计
- 深度优化 `PhotoWall` 组件及其子组件
- 优化移动端布局（`PhotoManagementPanel`、`PhotoItem` 等）
- 解决小屏幕上的布局和可用性问题
- 使用 Tailwind CSS 实现响应式设计

#### 技术细节
- 确保所有功能在移动设备上可访问且直观
- 保留桌面端宽屏布局
- 特别优化低 DPI 移动屏幕显示

## [0.6.9] - 2025-12-27
### Fixed
- **照片互动**: 修复了照片详情查看器中，作者修改“留言/感想”时无法正确保存到服务器的问题。通过补齐后端数据库更新链路，现在所有文字修改均能实时持久化并广播。

## [0.6.6] - 2025-12-27
### Fixed
- **PhotoWall**: 修复了上传照片时偶尔产生的 `TypeError`。现在前端会提交更完备的元数据包供后端存储，适配了最新的文件夹存储架构。

## 📅 2025年12月27日 - 安全加重与稳定性修复 (CSRF & Upload)

### 2025-12-27: 修复 CSRF 产生的上传错误
**相关记录**: 后端配置补全与前端上传流加固

#### 主要变更
- **上传流安全增强**: 修复了照片上传时报 "misconfigured csrf" 或 403 错误的问题
- **自动获取 Token**: 在上传前自动调用异步接口获取最新的 CSRF Token
- **Cookie 凭据同步**: 启用 `credentials: 'include'` 确保跨域上传时 CSRF Cookie 能正确传输
- **错误捕获优化**: 完善了上传失败时的服务端错误解析，提供更友好的 UI 提示

---

## 📅 2025年12月24日 - 深度优化阶段

### 2025-12-24 上午: PhotoWall 深度优化
**会话**: `f00f5b40-8af3-4ac8-99b0-b7a12825ecf7`
**相关文档**:
- `.agent/photowall-refactor-report.md`
- `.agent/photowall-docs-README.md`
- `.agent/photowall-architecture-guide.md`
- `.agent/photowall-architecture-diagram.md`
- `.agent/photowall-optimization-summary.md`
- `.agent/photowall-optimization-checklist.md`
- `.agent/photowall-bugfix-report.md`

#### 主要变更
- 深度优化 PhotoWall 组件架构
- 分离业务逻辑与 React 渲染组件
- 重构代码以降低维护成本
- 提高代码可读性和可复用性
- 创建专用业务逻辑层
- 使用专门的 hooks 优化状态管理
- 解耦事件处理器
- 确保 React 组件仅负责 UI 渲染

#### 技术细节
- 实现清晰的关注点分离
- 优化性能和内存使用
- 建立可扩展的组件架构
- 完善文档和开发指南

#### 新增 Hooks
- `usePhotoWallModals.js` - 模态框状态管理
- `usePhotoWallHandlers.js` - 事件处理逻辑

---

### 2025-12-24 上午: PhotoWall Bug 修复
**会话**: 当前会话
**相关文档**:
- `.agent/photowall-bugfix-implementation.md`

#### Bug 修复
- [x] 照片墙：
    - [x] 修复长按照片弹出的旋转Modal以及删除按钮弹出的确认Modal渲染逻辑（已实现全局渲染）
    - [x] 修复上传照片坐标偏差问题（已实现根据点击位置精准生成）
    - [x] 修复因 CSRF 配置错误导致的上传失败问题（已引入 `cookie-parser` 并实现动态 Token 获取）

#### 技术细节
- **业务逻辑层**：
  - 添加 `calculateClickPosition()` 方法计算点击位置
  - 考虑画布缩放比例和边界限制
- **Hooks 层**：
  - 扩展 `usePhotoWallModals` 添加 `rotateModal` 和 `photoDeleteModal`
  - 扩展 `usePhotoWallHandlers` 添加照片旋转和删除相关处理器
  - 使用 ref 保存点击位置用于上传
- **架构优势**：
  - 遵循之前的重构架构
  - Modal 在正确的层级渲染
  - 业务逻辑与 UI 完全分离

#### 新增文件
- `.agent/photowall-bugfix-implementation.md` - Bug 修复实施指南
- `src/components/features/photo-wall/PhotoRotateModal.jsx` - 照片旋转模态框组件

#### 修改文件
- `src/components/features/photo-wall/PhotoWall.jsx` - 添加全局Modal渲染和canvasRef
- `src/components/features/photo-wall/PhotoItem.jsx` - 移除Modal渲染，改为触发回调
- `src/components/features/photo-wall/CanvasZoom.jsx` - 优化移动端显示
- `src/components/features/photo-wall/business/photoWallBusiness.js` - 添加点击位置计算
- `src/components/features/photo-wall/hooks/usePhotoWallModals.js` - 扩展Modal管理
- `src/components/features/photo-wall/hooks/usePhotoWallHandlers.js` - 扩展事件处理器

#### 完成状态
- ✅ 更新 `PhotoWall.jsx` 组件
- ✅ 创建 `PhotoRotateModal.jsx` 组件
- ✅ 更新 `PhotoItem.jsx` 移除 Modal 渲染
- ✅ 修复长按处理和删除按钮处理
- ✅ 修复点击位置计算
- ✅ 修复 `updateRotation` 未定义错误
- ✅ 修复 `isCanvasDragging` 未定义错误

---

### 2025-12-24 上午: PhotoWall 后续 Bug 修复
**会话**: 当前会话

#### Bug 修复
- ✅ 修复标记违规操作模态框不自动关闭的问题
  - 在 `handleReasonConfirm` 中添加 `closeReasonModal()` 调用
  - 传递 `closeReasonModal` 到 `usePhotoWallHandlers`
  - 确保执行完操作后模态框正确关闭
- ✅ 修复照片管理箱中删除照片不起作用的问题
  - 修改 `handleSingleDelete` 传递照片对象而不是 ID
  - 移除不再使用的 `localConfirmModal` 状态
  - 统一使用 PhotoWall 的删除处理逻辑

#### 修改文件
- `src/components/features/photo-wall/hooks/usePhotoWallHandlers.js` - 添加关闭模态框逻辑
- `src/components/features/photo-wall/PhotoWall.jsx` - 传递 closeReasonModal 参数
- `src/components/features/photo-wall/PhotoManagementPanel.jsx` - 修复删除功能，优化移动端显示

---

## 📊 项目里程碑总结

### 🎯 核心功能
- ✅ 实时照片墙系统
- ✅ WebSocket 实时通讯
- ✅ 用户认证与授权
- ✅ 聊天与祝福系统
- ✅ 倒计时与新年特效
- ✅ 音乐播放器
- ✅ 管理后台

### 🛡️ 安全增强
- ✅ IP 封禁系统
- ✅ 内容审核与自动禁言
- ✅ 防重复上传机制
- ✅ 连接状态监控

### 🎨 UI/UX 优化
- ✅ 响应式设计（桌面端 + 移动端）
- ✅ 主题切换系统
- ✅ 国际化支持
- ✅ 动画与特效系统
- ✅ 音效反馈

### 🏗️ 架构改进
- ✅ 组件模块化重构
- ✅ 业务逻辑分离
- ✅ 代码规范统一
- ✅ 文档体系完善

---

## 📁 相关文档索引

### 重构文档
- `docs/refactor/COMPONENT_ORGANIZATION.md` - 组件组织规范
- `docs/refactor/REFACTORING_REPORT.md` - 重构报告
- `docs/refactor/FINAL_SUMMARY.md` - 最终总结
- `docs/refactor/QUICK_REFERENCE.md` - 快速参考

### 功能文档
- `docs/EPIC_COUNTDOWN_FEATURE.md` - 倒计时功能
- `docs/NEW_YEAR_FEATURES.md` - 新年特效
- `docs/TIMEZONE_NEW_YEAR_FEATURE.md` - 时区支持

### 修复文档
- `docs/HISTORY_MESSAGES_FIX.md` - 历史消息修复
- `docs/COUNTDOWN_FIXES.md` - 倒计时修复
- `docs/BACKEND_HISTORY_FIX.md` - 后端历史修复
- `docs/BUG_FIX_SUMMARY.md` - Bug 修复总结

### PhotoWall 文档
- `.agent/photowall-refactor-report.md` - 重构报告
- `.agent/photowall-docs-README.md` - 使用文档
- `.agent/photowall-architecture-guide.md` - 架构指南
- `.agent/photowall-optimization-summary.md` - 优化总结
- `.agent/photowall-bugfix-implementation.md` - Bug 修复实施指南

### 安全文档
- `docs/SECURITY_ENHANCEMENT_SUMMARY.md` - 安全增强总结
- `docs/PROFANITY_AUTO_MUTE_BACKEND_TODO.md` - 自动禁言功能

---

## 🔮 未来规划

详见 `TODOLIST.md` 中的开发路线图，包括：
- 礼物系统开发
- 游戏中心扩展
- 性能监控仪表盘
- 深度情感交互关键词
- 环境感官优化

---

**最后更新**: 2025-12-24
**项目状态**: 🟢 活跃开发中
**版本**: v1.0.0-beta
