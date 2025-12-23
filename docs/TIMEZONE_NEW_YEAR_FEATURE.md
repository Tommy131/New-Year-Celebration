# 新年特效时区支持功能

## 📅 更新时间
2025-12-23 06:16 UTC+1

## 🎯 功能概述
将新年倒计时和特效触发逻辑从**硬编码的北京时间**改为**根据用户选择的显示时区**动态触发，让全球各地的用户都能在自己的本地时间庆祝新年。

---

## ❌ 修复前的问题

### 问题描述
在原始实现中，新年特效（倒计时、烟花、新年祝福）**始终使用北京时间触发**：

```javascript
// 旧代码 - 硬编码使用北京时间
const bjMonth = bjTime.getMonth();
const bjDate = bjTime.getDate();
const bjHour = bjTime.getHours();
const bjMinute = bjTime.getMinutes();
const bjSecond = bjTime.getSeconds();

// 新年逻辑 (12月31日 23:59 开始倒计时)
const isNewYearEve = bjMonth === 11 && bjDate === 31;
const isNewYearDay = bjMonth === 0 && bjDate === 1;

if (isNewYearEve && bjHour === 23 && bjMinute === 59) {
  setCountdown(60 - bjSecond);
}
```

### 影响范围
- 🌍 **纽约用户** (UTC-5): 在本地时间 12月31日 11:00 AM 看到倒计时（北京时间 0:00）
- 🌍 **伦敦用户** (UTC+0): 在本地时间 12月31日 4:00 PM 看到倒计时（北京时间 0:00）
- 🌍 **东京用户** (UTC+9): 在本地时间 1月1日 1:00 AM 看到倒计时（北京时间 0:00）
- ✅ **北京用户** (UTC+8): 在本地时间 1月1日 0:00 看到倒计时 ✓

**结论：** 只有北京时区的用户能在正确的时间看到新年特效！

---

## ✅ 修复后的实现

### 核心改进
新年特效现在**根据用户选择的显示时区**触发：

```javascript
// 新代码 - 动态使用显示时区
// 🎯 根据用户选择的显示时区来触发新年特效
// 如果用户选择本地时间，则使用本地时间触发
// 如果用户选择北京时间，则使用北京时间触发
const effectTime = displayTimezone === 'local' ? activeDate : bjTime;

const effectMonth = effectTime.getMonth(); // 0-11
const effectDate = effectTime.getDate();
const effectHour = effectTime.getHours();
const effectMinute = effectTime.getMinutes();
const effectSecond = effectTime.getSeconds();

// 新年逻辑 (12月31日 23:59 开始倒计时)
const isNewYearEve = effectMonth === 11 && effectDate === 31;
const isNewYearDay = effectMonth === 0 && effectDate === 1;

if (isNewYearEve && effectHour === 23 && effectMinute === 59) {
  setCountdown(60 - effectSecond);
}

// 烟花触发: 1月1日 00:00 ~ 01:00 (持续1小时)
const isCelebrating = isNewYearDay && effectHour === 0;
```

### 依赖更新
在 `useEffect` 的依赖数组中添加了 `displayTimezone`：

```javascript
}, [testMode, testTime, showFireworks, showNewYearEffect, isManualFireworks, displayTimezone]);
```

这确保当用户切换时区时，特效触发逻辑会立即更新。

---

## 🌐 用户体验改进

### 场景 1: 本地时间模式（默认）
用户看到的是**自己所在时区的新年**：

```
用户位置: 纽约 (UTC-5)
显示设置: 本地时间
触发时间: 纽约时间 12月31日 23:59 → 1月1日 0:00
特效: ✅ 在纽约新年时触发
```

### 场景 2: 北京时间模式
用户看到的是**北京时区的新年**：

```
用户位置: 纽约 (UTC-5)
显示设置: 北京时间
触发时间: 北京时间 12月31日 23:59 → 1月1日 0:00
         (纽约时间 12月31日 10:59 AM → 11:00 AM)
特效: ✅ 在北京新年时触发
```

### 场景 3: 时区切换
用户可以通过点击 Header 中的时区切换按钮在两种模式间切换：

```
点击 "本地时间" → 切换到 "北京时间"
特效触发逻辑立即更新
```

---

## 🎆 触发的特效

### 1. 倒计时 (Countdown)
**触发时间:** 12月31日 23:59:00 - 23:59:59

**显示内容:**
- 60秒倒计时数字
- "秒后进入 2026" 提示文字
- 到达 0 时显示 "🎊 新年快乐！🎊"

### 2. 烟花 (Fireworks)
**触发时间:** 1月1日 00:00:00 - 00:59:59（持续1小时）

**视觉效果:**
- 全屏烟花动画
- 多彩粒子效果
- 自动持续1小时后关闭

### 3. 新年特效 (NewYearEffect)
**触发时间:** 1月1日 00:00:00 - 00:00:02（仅触发一次）

**显示内容:**
- 新年祝福文字动画
- 装饰性图标（皇冠、星星等）
- 特殊的视觉效果

---

## 🔧 技术实现细节

### 时区选择逻辑
```javascript
// Header 组件中的时区切换按钮
<button onClick={toggleTimezone}>
  <Globe className="w-4 h-4 md:w-5 md:h-5 text-blue-400" />
  <span>{timezoneLabel}</span>
</button>

// useTimezoneToggle hook
const toggle = () => {
  const newTimezone = displayTimezone === 'local' ? 'beijing' : 'local';
  setDisplayTimezone(newTimezone);
};
```

### 时间计算
```javascript
// 本地时间
const localTime = new Date();

// 北京时间
const getBeijingTime = (now) => {
  const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
  const beijingOffset = 8 * 60 * 60000;
  return new Date(utc + beijingOffset);
};

// 特效时间（根据用户选择）
const effectTime = displayTimezone === 'local' ? localTime : beijingTime;
```

---

## 📊 对比表格

| 特性 | 修复前 | 修复后 |
|------|--------|--------|
| **触发时区** | 仅北京时间 | 用户选择的时区 |
| **全球用户体验** | ❌ 不一致 | ✅ 一致 |
| **本地新年庆祝** | ❌ 不支持 | ✅ 支持 |
| **北京新年庆祝** | ✅ 支持 | ✅ 支持 |
| **时区切换** | ❌ 无效果 | ✅ 立即生效 |
| **用户控制** | ❌ 无 | ✅ 完全控制 |

---

## 🧪 测试场景

### 测试 1: 本地时间新年
1. 确保时区设置为"本地时间"
2. 使用测试面板将时间设置为 23:59
3. 观察倒计时从 60 开始
4. 验证在 0:00 时触发烟花和新年特效

### 测试 2: 北京时间新年
1. 点击时区切换按钮，切换到"北京时间"
2. 使用测试面板将时间设置为 23:59
3. 观察倒计时从 60 开始
4. 验证在 0:00 时触发烟花和新年特效

### 测试 3: 时区切换
1. 在倒计时进行中切换时区
2. 验证倒计时立即更新或停止（取决于新时区的时间）
3. 验证特效根据新时区正确触发

### 测试 4: 跨时区场景
对于不同时区的用户（可通过修改系统时区模拟）：
- ✅ 纽约用户在纽约时间 0:00 看到特效
- ✅ 伦敦用户在伦敦时间 0:00 看到特效
- ✅ 东京用户在东京时间 0:00 看到特效
- ✅ 北京用户在北京时间 0:00 看到特效

---

## 📁 修改的文件

### 主要修改
1. **`src/hooks/useTime.js`**
   - 将 `bjTime` 改为 `effectTime`（根据 `displayTimezone` 动态选择）
   - 更新所有新年逻辑使用 `effectTime`
   - 在依赖数组中添加 `displayTimezone`

### 相关文件（无需修改）
- `src/components/layouts/header/Header.jsx` - 时区切换按钮
- `src/components/ui/clock/Countdown.jsx` - 倒计时显示
- `src/components/ui/effects/NewYearEffect.jsx` - 新年特效
- `src/components/ui/effects/Fireworks.jsx` - 烟花效果

---

## 🎉 用户价值

### 对全球用户
- ✅ **公平性**: 每个时区的用户都能在自己的新年时刻庆祝
- ✅ **灵活性**: 可以选择庆祝本地新年或北京新年（或两者都庆祝！）
- ✅ **真实感**: 特效在正确的时间触发，增强沉浸感

### 对应用
- ✅ **国际化**: 真正的全球化应用
- ✅ **用户体验**: 更好的用户控制和个性化
- ✅ **技术优雅**: 代码更加灵活和可维护

---

## 💡 未来扩展建议

### 1. 多时区同时庆祝
允许用户添加多个时区，在每个时区的新年都触发特效：
```javascript
const watchedTimezones = ['local', 'beijing', 'newyork', 'london'];
// 在每个时区的 0:00 都触发特效
```

### 2. 时区列表
提供一个下拉菜单，让用户选择任意时区：
```javascript
<select onChange={handleTimezoneChange}>
  <option value="local">本地时间</option>
  <option value="Asia/Shanghai">北京时间</option>
  <option value="America/New_York">纽约时间</option>
  <option value="Europe/London">伦敦时间</option>
  <option value="Asia/Tokyo">东京时间</option>
</select>
```

### 3. 新年历史记录
记录用户已经庆祝过的时区新年：
```javascript
const celebratedTimezones = ['Asia/Shanghai', 'Europe/London'];
// 显示"已庆祝"标记
```

### 4. 倒计时预告
提前显示即将到来的新年倒计时：
```javascript
// 在 23:50 开始显示"10分钟后进入新年倒计时"
```

---

## 🔍 代码审查要点

### 关键变更
```diff
- const bjMonth = bjTime.getMonth();
- const bjDate = bjTime.getDate();
- const bjHour = bjTime.getHours();
- const bjMinute = bjTime.getMinutes();
- const bjSecond = bjTime.getSeconds();
+ const effectTime = displayTimezone === 'local' ? activeDate : bjTime;
+ const effectMonth = effectTime.getMonth();
+ const effectDate = effectTime.getDate();
+ const effectHour = effectTime.getHours();
+ const effectMinute = effectTime.getMinutes();
+ const effectSecond = effectTime.getSeconds();
```

### 依赖更新
```diff
- }, [testMode, testTime, showFireworks, showNewYearEffect, isManualFireworks]);
+ }, [testMode, testTime, showFireworks, showNewYearEffect, isManualFireworks, displayTimezone]);
```

---

**实现完成** ✅

现在用户可以在自己的时区庆祝新年了！🎊🌍
