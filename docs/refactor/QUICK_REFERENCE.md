# 重构快速参考指南

本指南提供快速查找和应用新工具函数/组件的方法。

## 📚 常用导入速查

### 权限相关
```javascript
import { ROLES } from '../utils/constants';
import { isAdmin, isRoot, canBanUser, canMuteUser } from '../utils/permissions';
```

### 用户状态相关
```javascript
import { getUserStatus, isUserMuted, getMessageUserStatus } from '../utils/userStatus';
```

### 样式类名相关
```javascript
import { cn, getMessageContainerClass, getButtonClass } from '../utils/classNames';
```

### 通用组件
```javascript
import { RoleBadge, StatusIndicator, Button } from './components/common';
```

### 其他常量
```javascript
import { GAME_STATE, SOCKET_EVENTS, TIMEZONES } from '../utils/constants';
```

---

## 🔧 常见重构模式

### 模式 1: 权限检查

**旧代码**:
```javascript
const isAdmin = userRole === 'admin' || userRole === 'root';
```

**新代码**:
```javascript
import { isAdmin } from '../utils/permissions';
const adminStatus = isAdmin(userRole);
```

---

### 模式 2: 封禁权限检查

**旧代码**:
```javascript
if (userRole !== 'root') return false;
if (targetRole === 'root') return false;
if (userRole === 'admin' && targetRole === 'admin') return false;
```

**新代码**:
```javascript
import { canBanUser } from '../utils/permissions';
if (!canBanUser(userRole, targetRole, currentUsername, targetUsername)) return false;
```

---

### 模式 3: 用户状态获取

**旧代码**:
```javascript
const data = userRolesMap[userUuid];
const isMuted = data?.is_muted;
const isBanned = data?.is_banned;
```

**新代码**:
```javascript
import { getUserStatus } from '../utils/userStatus';
const { isMuted, isBanned, role } = getUserStatus(userUuid, userRolesMap);
```

---

### 模式 4: 消息用户状态

**旧代码**:
```javascript
const getUserRole = (msg) => {
  const data = userRolesMap?.[msg.user_uuid];
  if (typeof data === 'object') return data.role;
  return data || msg.role || 'user';
};
```

**新代码**:
```javascript
import { getMessageUserStatus } from '../utils/userStatus';
const { role, isMuted, isBanned } = getMessageUserStatus(msg, userRolesMap);
```

---

### 模式 5: 复杂 className

**旧代码**:
```javascript
className={`base-class ${
  isRoot ? 'root-styles' :
  isAdmin ? 'admin-styles' :
  'user-styles'
} ${isMuted ? 'muted-styles' : ''}`}
```

**新代码**:
```javascript
import { getMessageContainerClass } from '../utils/classNames';
className={getMessageContainerClass({ role, isMuted, isBanned })}
```

---

### 模式 6: 多条件 className

**旧代码**:
```javascript
className={`base ${cond1 ? 'class1' : ''} ${cond2 ? 'class2' : ''}`}
```

**新代码**:
```javascript
import { cn } from '../utils/classNames';
className={cn('base', cond1 && 'class1', cond2 && 'class2')}
```

---

### 模式 7: 角色徽章渲染

**旧代码**:
```javascript
{role === 'root' && (
  <div className="...">
    <Crown className="w-3 h-3" />
    <span>ROOT</span>
  </div>
)}
{role === 'admin' && (
  <div className="...">
    <Shield className="w-3 h-3" />
    <span>ADMIN</span>
  </div>
)}
```

**新代码**:
```javascript
import { RoleBadge } from './components/common';
<RoleBadge role={role} size="default" />
```

---

### 模式 8: 按钮组件

**旧代码**:
```javascript
<button
  onClick={handleClick}
  className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-all active:scale-95"
>
  确定
</button>
```

**新代码**:
```javascript
import { Button } from './components/common';
<Button onClick={handleClick} variant="primary" size="default">
  确定
</Button>
```

---

### 模式 9: 状态指示器

**旧代码**:
```javascript
{isMuted && (
  <div className="...">
    <span>禁言中</span>
  </div>
)}
```

**新代码**:
```javascript
import { StatusIndicator } from './components/common';
{isMuted && <StatusIndicator status="muted" />}
```

---

### 模式 10: 常量使用

**旧代码**:
```javascript
if (gameState.state === 'PLAYING') { ... }
socket.emit('login', data);
if (role === 'admin' || role === 'root') { ... }
```

**新代码**:
```javascript
import { GAME_STATE, SOCKET_EVENTS, ROLES } from '../utils/constants';
if (gameState.state === GAME_STATE.PLAYING) { ... }
socket.emit(SOCKET_EVENTS.LOGIN, data);
if (role === ROLES.ADMIN || role === ROLES.ROOT) { ... }
```

---

## 🎯 组件重构检查清单

在重构组件时，按以下顺序检查：

### 1. ✅ 导入优化
- [ ] 替换魔法字符串为常量导入
- [ ] 添加需要的工具函数导入
- [ ] 添加通用组件导入
- [ ] 移除不再需要的图标导入（如被 RoleBadge 替代的）

### 2. ✅ 权限逻辑
- [ ] 替换内联权限检查为工具函数
- [ ] 使用 `isAdmin()`, `isRoot()` 替代条件判断
- [ ] 使用 `canBanUser()`, `canMuteUser()` 替代复杂逻辑

### 3. ✅ 状态管理
- [ ] 使用 `getUserStatus()` 获取用户状态
- [ ] 使用 `getMessageUserStatus()` 处理消息用户
- [ ] 替换重复的状态提取逻辑

### 4. ✅ 样式优化
- [ ] 使用 `cn()` 简化复杂 className
- [ ] 使用专用函数（如 `getMessageContainerClass()`）
- [ ] 统一条件样式逻辑

### 5. ✅ 组件替换
- [ ] 用 `RoleBadge` 替换角色徽章渲染
- [ ] 用 `StatusIndicator` 替换状态显示
- [ ] 用 `Button` 替换普通按钮

### 6. ✅ 常量应用
- [ ] 替换角色字符串为 `ROLES.*`
- [ ] 替换游戏状态为 `GAME_STATE.*`
- [ ] 替换 Socket 事件为 `SOCKET_EVENTS.*`

---

## 💡 最佳实践提示

### DO ✅

1. **逐步迁移**
   - 一次重构一个组件
   - 保持代码可运行
   - 测试每个变更

2. **保持一致性**
   - 统一使用工具函数
   - 不要混用旧写法和新写法
   - 遵循已建立的模式

3. **充分注释**
   - 解释为什么使用某个工具
   - 标记复杂的业务逻辑
   - 更新相关文档

4. **测试验证**
   - 确认功能正常
   - 检查UI样式未变
   - 验证权限逻辑正确

### DON'T ❌

1. **不要一次性重构所有文件**
   - 容易出错
   - 难以定位问题
   - 影响其他开发

2. **不要改变UI行为**
   - 保持原有样式
   - 维持用户体验
   - 只优化代码结构

3. **不要过度优化**
   - 简单逻辑不必提取
   - 避免过度抽象
   - 保持代码可读

4. **不要忽略性能**
   - 注意不必要的重渲染
   - 合理使用 memo
   - 监控应用性能

---

## 🔍 快速查找表

### 需要检查权限？
→ `utils/permissions.js`

### 需要检查用户状态？
→ `utils/userStatus.js`

### 需要生成复杂className？
→ `utils/classNames.js`

### 需要显示角色徽章？
→ `components/common/RoleBadge.jsx`

### 需要显示状态标签？
→ `components/common/StatusIndicator.jsx`

### 需要统一的按钮？
→ `components/common/Button.jsx`

### 需要常量值？
→ `utils/constants.js`

---

## 📝 代码审查要点

在代码审查时，关注：

### 功能完整性
- ✅ 所有功能正常工作
- ✅ 权限检查正确
- ✅ 状态显示准确

### 代码质量
- ✅ 没有重复代码
- ✅ 使用了工具函数
- ✅ 常量替代魔法字符串

### UI一致性
- ✅ 样式保持不变
- ✅ 交互体验一致
- ✅ 响应式布局正常

### 可维护性
- ✅ 代码清晰易读
- ✅ 逻辑集中管理
- ✅ 注释充分

---

## 🎓 学习资源

### 已创建的文档
1. `.refactor-plan.md` - 重构计划
2. `REFACTORING_REPORT.md` - 完成报告
3. `REFACTORING_EXAMPLES.md` - 实例对比
4. `QUICK_REFERENCE.md` - 本文档

### 推荐阅读顺序
1. 先看 `REFACTORING_REPORT.md` 了解整体
2. 再看 `REFACTORING_EXAMPLES.md` 学习具体案例
3. 使用本文档作为日常参考
4. 查看 `.refactor-plan.md` 了解未来计划

---

## 💬 获取帮助

### 遇到问题？

1. **查看文档**: 先检查本指南和示例文档
2. **查看源码**: 工具函数都有 JSDoc 注释
3. **参考已重构组件**: ChatRoom.jsx 和 Header.jsx 是好例子
4. **保持简单**: 不确定时，先用简单方法

### 常见问题

**Q: 是否必须一次性重构所有组件？**
A: 不必，可以逐步进行。新代码和旧代码可以共存。

**Q: 重构后性能会变差吗？**
A: 不会。工具函数只是组织代码的方式，不影响性能。

**Q: 可以自定义样式吗？**
A: 可以。所有组件都支持传入自定义 className。

**Q: 需要修改工具函数怎么办？**
A: 直接修改工具文件，所有使用的地方会自动更新。

---

## 🚀 快速开始

如果你现在就要重构一个组件，按以下步骤：

1. **复制现有代码作为备份**
2. **添加必要的导入**（参考本文档）
3. **替换重复逻辑**（从简单的开始）
4. **替换角色徽章**（使用 RoleBadge）
5. **优化 className**（使用工具函数）
6. **测试功能**
7. **提交代码**

**记住**: 重构是为了让代码更好，不是为了追求完美。渐进式改进是最佳策略！
