# 脏字过滤自动禁言功能 - 后端待完成修改清单

## ✅ 已完成的前端修改

1. **`src/components/features/admin/tabs/SettingsTab.jsx`** - 完全重写
   - 添加脏字过滤设置界面
   - 限制只有ROOT可以访问和修改
   - 添加触发次数和禁言时长设置

2. **`src/components/features/admin/AdminPanel.jsx`** - 更新
   - 传递`isRoot`权限给SettingsTab

3. **`server/src/database.js`** - 更新
   - 添加`profanity_violations`表
   - 添加相关数据库操作函数

## 🔧 需要完成的后端修改

### 1. 修改 `server/src/services/chatService.js`

在 `_processMessage` 方法中添加脏字检测和自动禁言逻辑：

```javascript
_processMessage: (user, text, color, timezone) => {
    // 检测原始文本中的脏字
    const profanityDetails = profanityFilter.filterWithDetails(text);

    if (profanityDetails.hasProfanity) {
        //记录违规
        profanityDetails.matches.forEach(match => {
            database.recordProfanityViolation(user.uuid, match.word, text);
        });

        // 获取设置
        const maxViolations = parseInt(database.getSetting('profanity_max_violations', '3'));
        const muteDuration = parseInt(database.getSetting('profanity_mute_duration', '30')); // 分钟

        // 检查违规次数（24小时内）
        const violationCount = database.getProfanityViolationCount(user.uuid, 24);

        if (violationCount >= maxViolations) {
            // 自动禁言
            const expires = new Date(Date.now() + muteDuration * 60000).toISOString();
            database.muteUser(user.uuid, expires, 'system');

            throw {
                message: `检测到脏话违规${violationCount}次，已自动禁言${muteDuration}分钟`,
                code: 'AUTO_MUTED',
                remaining: muteDuration
            };
        }

        // 使用过滤后的文本（脏话已被***替换）
        text = profanityDetails.filtered;
    }

    const cleanText = text; // 已经过滤
    const msg = database.createMessage(user.uuid, user.username, cleanText, color || '#FFFFFF', timezone || 'UTC');

    return {
        id: msg.id,
        user: msg.username,
        text: msg.text,
        color: msg.color,
        timezone: msg.timezone,
        time: msg.created_at,
        user_uuid: user.uuid,
        role: user.role,
        cleanText
    };
}
```

### 2. 修改 `server/src/socket/handlers/admin.js`

添加新的socket事件处理器：

```javascript
// 在文件末尾添加以下代码：

// 获取脏字过滤设置
socket.on('get_profanity_settings', (callback) => {
    if (!['root', 'admin'].includes(socket.userRole)) {
        socket.emit('error', { message: '权限不足' });
        return;
    }

    const settings = {
        maxViolations: database.getSetting('profanity_max_violations', '3'),
        muteDuration: database.getSetting('profanity_mute_duration', '30')
    };

    if (callback) callback(settings);
});

// 更新脏字过滤设置（仅ROOT）
socket.on('update_profanity_settings', ({ maxViolations, muteDuration }) => {
    if (socket.userRole !== 'root') {
        socket.emit('error', { message: '权限不足：仅顶级管理员可修改此设置' });
        return;
    }

    database.setSetting('profanity_max_violations', maxViolations.toString());
    database.setSetting('profanity_mute_duration', muteDuration.toString());

    socket.emit('success', { message: '脏字过滤设置已更新' });

    // 广播给所有管理员
    io.to('admins').emit('settings_updated', {
        profanity_max_violations: maxViolations,
        profanity_mute_duration: muteDuration
    });
});
```

### 3. 初始化默认设置

在 `server/server.js` 的初始化部分添加：

```javascript
// 初始化默认设置
if (!database.getSetting('profanity_max_violations')) {
    database.setSetting('profanity_max_violations', '3');
}
if (!database.getSetting('profanity_mute_duration')) {
    database.setSetting('profanity_mute_duration', '30');
}
```

## 功能说明

### 自动禁言流程

1. 用户发送包含脏话的消息
2. 系统检测到脏话并记录违规
3. 检查24小时内的违规次数
4. 如果达到设定阈值（默认3次），自动禁言
5. 消息中的脏话被 `***` 替换后发送（不显示原脏话）

### 权限控制

- **ROOT管理员**：可以查看和修改所有设置
- **普通管理员**：只能查看设置，无法修改
- **普通用户**：无法访问设置页面

### 设置项

1. **触发禁言的违规次数**：默认3次（24小时滚动窗口）
2. **自动禁言时长**：默认30分钟

### 数据库表结构

```sql
CREATE TABLE IF NOT EXISTS profanity_violations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_uuid TEXT,
    violated_word TEXT,
    message_text TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_uuid) REFERENCES users(uuid)
);
```

## 测试建议

1. 测试脏话检测和过滤
2. 测试违规次数累积
3. 测试自动禁言触发
4. 测试ROOT权限访问限制
5. 测试设置保存和读取
