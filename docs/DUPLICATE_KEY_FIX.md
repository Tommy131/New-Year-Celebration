# 修复：OnlineUsersModal 重复 Key 警告

## 问题
```
Warning: Encountered two children with the same key, `79221dac-ab01-4cc6-adc4-a1bc45fbcefa`.
Keys should be unique so that components maintain their identity across updates.
```

## 原因
当同一个用户有多个连接时，`onlineUsers` 数组中会包含相同的 UUID，导致 React key 重复。

## 解决方案
在 `OnlineUsersModal.jsx` 中，将 key 从单纯使用 UUID 改为结合索引：

### 修改前
```javascript
onlineUsers.map((user) => (
    <OnlineUserRow
        key={user.uuid || user.username}
        user={user}
    />
))
```

### 修改后
```javascript
onlineUsers.map((user, index) => (
    <OnlineUserRow
        key={`user-${user.uuid || user.username}-${index}`}
        user={user}
    />
))
```

同时也优化了访客列表的 key：
```javascript
key={`guest-${guest.ip}-${index}`}
```

## 效果
✅ 消除了 React key 重复警告
✅ 即使同一用户有多个连接也能正确显示
✅ 保持了列表的稳定性和性能

---

**修复时间:** 2025-12-23 06:09 UTC+1
**修改文件:** `src/components/layouts/header/OnlineUsersModal.jsx`
