# 新年特效功能实现指南

## 已完成的功能

### 1. ✅ 首次访问提示气泡
- **文件**: `src/components/ui/common/FloatingTooltip.jsx`
- **集成位置**: `src/components/layouts/header/Header.jsx`
- **功能**: 新用户首次访问时，在导航区域显示提示气泡，引导用户了解主页和时光墙切换功能
- **存储**: 使用 localStorage 的 `hasSeenNavTooltip` 键记录用户是否已看过提示

### 2. ✅ 新年祝福滚动组件
- **文件**: `src/components/ui/effects/NewYearWishesScroller.jsx`
- **集成位置**: `src/components/app/AppShell.jsx` (聊天室和祝福墙上方)
- **功能**: 跨年后一小时内，以炫酷方式滚动播放新年祝福
- **特效**: 淡入淡出动画、背景光效、装饰星星、进度指示器
- **触发条件**: `showNewYearCelebration && wishes.length > 0`

### 3. ✅ FlipClock 两侧照片回忆
- **文件**: `src/components/ui/effects/PhotoMemories.jsx`
- **集成位置**: `src/components/app/AppShell.jsx` (FlipClock 两侧)
- **功能**: 跨年后一小时内，在 FlipClock 左右两侧随机显示照片墙中的照片
- **特效**:
  - 宝丽来相框效果（白色边框 + 底部文字区域）
  - 淡入淡出动画
  - 相机闪光效果
  - 背景发光效果
  - 悬停旋转动画
  - 照片缩放效果
- **触发条件**: `showNewYearCelebration && allPhotos.length > 0`
- **智能特性**:
  - 避免重复显示同一张照片（直到所有照片都显示过）
  - 随机显示间隔（5-10秒）
  - 左右两侧独立显示
  - 响应式设计（小屏幕自动调整尺寸）

## 实现要点

### 响应式设计
- 照片回忆在不同屏幕尺寸下自动调整大小
  - 小屏: 160x160px (w-40 h-40)
  - 中屏: 192x192px (w-48 h-48)
  - 大屏: 224x224px (w-56 h-56)
  - 超大屏: 256x256px (w-64 h-64)
- 使用 Tailwind 的响应式前缀 (`sm:`, `md:`, `lg:`)

### 性能优化
- 照片随机显示，避免重复（使用 Set 跟踪已显示的照片）
- 使用 CSS 动画而非 JS 动画（GPU 加速）
- 适当的间隔时间避免过于频繁（5-10秒随机）
- 使用 `useCallback` 优化函数引用

### 用户体验
- 所有动画都流畅自然（1秒淡入淡出）
- 提供关闭选项（对于提示气泡）
- 不遮挡重要内容（使用 z-30，低于 Header 的 z-50）
- 宝丽来相框增加怀旧感和温馨感
- 手写字体效果增加个性化

## 测试建议

1. **测试新年特效**:
   - 使用 TestPanel 设置时间为 1月1日 00:00-00:59
   - 确认照片回忆和祝福滚动都出现

2. **测试首次访问提示**:
   - 清除 localStorage (`localStorage.removeItem('hasSeenNavTooltip')`)
   - 刷新页面，确认提示气泡出现

3. **测试照片回忆**:
   - 上传多张照片（至少5张以上）
   - 观察照片是否随机显示
   - 确认不会短时间内重复显示同一张照片
   - 检查响应式布局（调整浏览器窗口大小）

4. **测试祝福滚动**:
   - 发送多条祝福（至少3条以上）
   - 观察祝福是否循环滚动
   - 确认动画流畅

## 技术细节

### PhotoMemories 组件特性
- **Props**:
  - `photos`: 照片数组，每个对象包含 `{ id, url, username, uploadedAt }`
  - `side`: 显示位置，`'left'` 或 `'right'`

- **状态管理**:
  - `currentPhoto`: 当前显示的照片
  - `isVisible`: 控制淡入淡出
  - `usedPhotoIds`: Set 类型，跟踪已显示的照片 ID

- **动画效果**:
  - 闪光动画：0.8秒，4次闪烁
  - 淡入淡出：1秒过渡
  - 旋转动画：左侧 -3° → -1°，右侧 3° → 1°
  - 缩放动画：悬停时照片放大 1.05 倍

### NewYearWishesScroller 组件特性
- **Props**:
  - `wishes`: 祝福数组

- **显示逻辑**:
  - 每条祝福显示 5 秒
  - 自动循环播放
  - 显示用户名和祝福内容
  - 进度条指示当前进度

## 代码示例

### 在 AppShell 中的集成

```jsx
// 导入组件
import { PhotoMemories } from '../ui/effects/PhotoMemories';
import { NewYearWishesScroller } from '../ui/effects/NewYearWishesScroller';

// 在 FlipClock 区域
{countdown !== null ? (
    <Countdown countdown={countdown} key={countdownTimestamp} />
) : (
    <>
        {/* 新年后一小时：照片回忆 - 在 FlipClock 两侧显示 */}
        {showNewYearCelebration && allPhotos.length > 0 && (
            <>
                <PhotoMemories photos={allPhotos} side="left" />
                <PhotoMemories photos={allPhotos} side="right" />
            </>
        )}
        <FlipClock displayTime={displayTime} />
    </>
)}

// 在聊天/祝福区域上方
<div className="bg-black/10 backdrop-blur-sm p-4 mt-auto">
    <div className="max-w-7xl mx-auto">
        {/* 新年祝福滚动 - 跨年后一小时内显示 */}
        {showNewYearCelebration && wishes.length > 0 && (
            <div className="mb-4">
                <NewYearWishesScroller wishes={wishes} />
            </div>
        )}
        {/* ... 聊天室和祝福墙 ... */}
    </div>
</div>
```
