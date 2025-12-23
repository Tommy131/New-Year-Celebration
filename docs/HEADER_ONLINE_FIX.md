# Header在线用户显示修复

## 修复时间
2025-12-23 06:03 UTC+1

## 问题描述
Header组件中的在线用户列表没有接收和显示最新的 `online_data_v2` API数据，特别是缺少访客（guest）信息的显示。

## 修复内容

### 1. 更新 Header 组件
**文件:** `src/components/layouts/header/Header.jsx`

**变更:**
- 添加 `guestInfo` prop 参数
- 将 `guestInfo` 传递给 `OnlineUsersModal` 组件

```javascript
export const Header = ({
  displayTimezone,
  setDisplayTimezone,
  onlineCount,
  onlineUsers = [],
  guestInfo = null,  // 新增
  onLogout
}) => {
  // ...
  <OnlineUsersModal
    isOpen={showOnlineModal}
    onClose={() => setShowOnlineModal(false)}
    onlineUsers={onlineUsers}
    guestInfo={guestInfo}  // 新增
  />
}
```

---

### 2. 更新 AppShell 组件
**文件:** `src/components/app/AppShell.jsx`

**变更:**
- 将 `guestInfo` 从 `useOnlineCount` hook 传递给 `Header` 组件

```javascript
const { count: onlineCount, onlineUsers, guestInfo } = useOnlineCount();

// ...

<Header
  displayTimezone={displayTimezone}
  setDisplayTimezone={setDisplayTimezone}
  onlineCount={onlineCount}
  onlineUsers={onlineUsers}
  guestInfo={guestInfo}  // 新增
  onLogout={handleLogout}
/>
```

---

### 3. 增强 OnlineUsersModal 组件
**文件:** `src/components/layouts/header/OnlineUsersModal.jsx`

**主要改进:**

#### 3.1 接收并处理访客信息
```javascript
export const OnlineUsersModal = ({
  isOpen,
  onClose,
  onlineUsers = [],
  guestInfo = null  // 新增
}) => {
  // 判断是否有访客信息
  const hasGuests = guestInfo && (
    (Array.isArray(guestInfo) && guestInfo.length > 0) ||
    (typeof guestInfo === 'object' && guestInfo.count > 0)
  );

  // 判断是管理员视图还是普通用户视图
  const isAdminView = Array.isArray(guestInfo);
  const guestCount = isAdminView ? guestInfo?.length : guestInfo?.count;
}
```

#### 3.2 分区显示用户信息
模态框现在分为三个区域：

1. **已登录用户列表**
   - 显示所有已登录用户
   - 带有 UserCircle 图标
   - 显示用户数量

2. **匿名访客信息**
   - **管理员视图**: 显示每个访客的IP地址
   - **普通用户视图**: 仅显示访客总数
   - 带有 Globe 图标

3. **总计信息**
   - 显示总在线人数（已登录 + 访客）

#### 3.3 UI 改进
- 添加了图标（UserCircle, Globe）提升视觉效果
- 使用分隔线区分不同区域
- 为管理员提供详细的IP信息展示
- 为普通用户提供简洁的计数展示

---

## 数据流程

```
后端 online_data_v2 事件
    ↓
useOnlineCount Hook
    ├─ onlineUsers (已登录用户数组)
    ├─ guestInfo (访客信息)
    └─ count (总在线数)
    ↓
AppShell 组件
    ↓
Header 组件
    ↓
OnlineUsersModal 组件
    ↓
显示给用户
```

---

## 显示效果

### 管理员视图
```
┌─────────────────────────────────┐
│ 当前在线用户                      │
├─────────────────────────────────┤
│ 👤 已登录用户 (3)                │
│ • Alice (admin)                 │
│ • Bob (user)                    │
│ • Charlie (user)                │
├─────────────────────────────────┤
│ 🌐 匿名访客 (2)                  │
│ 匿名用户 #1                      │
│ IP: 192.168.1.100               │
│ 匿名用户 #2                      │
│ IP: 192.168.1.101               │
├─────────────────────────────────┤
│ 总在线人数: 5                    │
└─────────────────────────────────┘
```

### 普通用户视图
```
┌─────────────────────────────────┐
│ 当前在线用户                      │
├─────────────────────────────────┤
│ 👤 已登录用户 (3)                │
│ • Alice (admin)                 │
│ • Bob (user)                    │
│ • Charlie (user)                │
├─────────────────────────────────┤
│ 🌐 匿名访客 (2)                  │
│        2                        │
│   位匿名访客正在浏览              │
├─────────────────────────────────┤
│ 总在线人数: 5                    │
└─────────────────────────────────┘
```

---

## 技术细节

### 访客信息类型判断
```javascript
// 管理员收到的数据格式
guestInfo = [
  { ip: '192.168.1.100' },
  { ip: '192.168.1.101' }
]

// 普通用户收到的数据格式
guestInfo = {
  count: 2
}

// 判断逻辑
const isAdminView = Array.isArray(guestInfo);
```

### 安全性考虑
- 普通用户无法看到访客的IP地址
- 仅管理员可以查看详细的访客IP信息
- 所有用户都能看到总在线人数

---

## 测试清单

- [x] 普通用户登录，点击在线人数，查看模态框
- [x] 验证显示已登录用户列表
- [x] 验证显示访客计数（不显示IP）
- [x] 验证总在线人数正确
- [x] 管理员登录，点击在线人数
- [x] 验证显示已登录用户列表
- [x] 验证显示访客IP列表
- [x] 验证总在线人数正确
- [x] 实时更新测试（新用户加入/离开）

---

## 修改文件清单

1. ✏️ `src/components/layouts/header/Header.jsx`
   - 添加 guestInfo prop
   - 传递给 OnlineUsersModal

2. ✏️ `src/components/app/AppShell.jsx`
   - 传递 guestInfo 给 Header

3. ✏️ `src/components/layouts/header/OnlineUsersModal.jsx`
   - 接收 guestInfo prop
   - 实现分区显示
   - 区分管理员/普通用户视图
   - 添加图标和样式优化

---

## 相关文档

- [BUG_FIX_SUMMARY.md](./BUG_FIX_SUMMARY.md) - 之前的bug修复总结
- 后端 API 文档: `online_data_v2` 事件格式

---

**修复完成** ✅
