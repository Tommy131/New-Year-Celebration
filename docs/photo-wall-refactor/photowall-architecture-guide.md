# 照片墙组件架构快速参考

## 目录结构

```
photo-wall/
├── business/
│   └── photoWallBusiness.js      # 业务逻辑层
├── hooks/
│   ├── usePhotoWall.js            # 核心状态管理
│   ├── usePhotoDrag.js            # 拖拽功能
│   ├── usePhotoWallModals.js      # 模态框管理
│   └── usePhotoWallHandlers.js    # 事件处理器
├── components/                     # 子组件
├── services/                       # 服务层
├── utils/                          # 工具函数
├── constants/                      # 常量配置
└── PhotoWall.jsx                   # 主组件
```

## 层次关系

```
┌─────────────────────────────────────┐
│         PhotoWall.jsx               │  UI层：只负责渲染
│         (React组件)                 │
└─────────────────────────────────────┘
              ↓ 使用
┌─────────────────────────────────────┐
│      usePhotoWallHandlers           │  事件处理层
│      (连接UI和业务逻辑)             │
└─────────────────────────────────────┘
              ↓ 调用
┌─────────────────────────────────────┐
│      PhotoWallBusiness              │  业务逻辑层
│      (纯JavaScript类)               │
└─────────────────────────────────────┘
              ↓ 使用
┌─────────────────────────────────────┐
│      photoWallService               │  服务层
│      (API调用)                      │
└─────────────────────────────────────┘
```

## 快速开发指南

### 添加新功能

#### 1. 添加新的业务规则

**文件**: `business/photoWallBusiness.js`

```javascript
// 示例：添加照片分享功能
static validateSharePermission(photo, currentUserId) {
  const isOwner = photo.userId === currentUserId;
  const isPublic = !photo.isPrivate;

  return { canShare: isOwner || isPublic };
}

static async handlePhotoShare(photoId, platform) {
  // 业务逻辑
  logger.log('分享照片:', photoId, '到', platform);
  // ...
}
```

#### 2. 添加新的事件处理器

**文件**: `hooks/usePhotoWallHandlers.js`

```javascript
// 在usePhotoWallHandlers中添加
const handlePhotoShare = useCallback((photo, platform) => {
  const { canShare } = PhotoWallBusiness.validateSharePermission(
    photo,
    currentUserId
  );

  if (!canShare) {
    openErrorModal('无权限', '您没有权限分享此照片');
    return;
  }

  PhotoWallBusiness.handlePhotoShare(photo.id, platform);
}, [currentUserId, openErrorModal]);

// 在返回值中添加
return {
  // ... 其他处理器
  handlePhotoShare
};
```

#### 3. 在UI中使用

**文件**: `PhotoWall.jsx`

```javascript
// 从usePhotoWallHandlers获取
const {
  // ... 其他处理器
  handlePhotoShare
} = usePhotoWallHandlers({ ... });

// 在JSX中使用
<button onClick={() => handlePhotoShare(photo, 'wechat')}>
  分享到微信
</button>
```

### 添加新的模态框

**文件**: `hooks/usePhotoWallModals.js`

```javascript
// 1. 添加状态
const [shareModal, setShareModal] = useState({
  isOpen: false,
  photo: null
});

// 2. 添加操作方法
const openShareModal = useCallback((photo) => {
  setShareModal({ isOpen: true, photo });
}, []);

const closeShareModal = useCallback(() => {
  setShareModal({ isOpen: false, photo: null });
}, []);

// 3. 在返回值中导出
return {
  // ... 其他状态
  shareModal,
  openShareModal,
  closeShareModal
};
```

### 修改现有功能

#### 修改业务规则

只需修改 `business/photoWallBusiness.js` 中的相应方法，UI层无需改动。

#### 修改UI

只需修改 `PhotoWall.jsx` 或子组件，业务逻辑层无需改动。

## 常用模式

### 权限验证模式

```javascript
// 1. 在PhotoWallBusiness中定义验证方法
static validateXxxPermission(data, userId, isAdmin) {
  // 验证逻辑
  return { canXxx: boolean, needsReason: boolean };
}

// 2. 在usePhotoWallHandlers中使用
const handleXxx = useCallback((data) => {
  const { canXxx, needsReason } = PhotoWallBusiness.validateXxxPermission(
    data, currentUserId, isAdmin
  );

  if (!canXxx) {
    openErrorModal('无权限', '...');
    return;
  }

  if (needsReason) {
    openReasonModal(data);
  } else {
    PhotoWallBusiness.handleXxx(data);
  }
}, [currentUserId, isAdmin, openErrorModal, openReasonModal]);
```

### 异步操作模式

```javascript
// 1. 在PhotoWallBusiness中定义异步方法
static async handleAsyncOperation(data) {
  try {
    const result = await someService.doSomething(data);
    logger.log('操作成功:', result);
    return { success: true, data: result };
  } catch (error) {
    logger.error('操作失败:', error);
    return {
      success: false,
      error: 'operation_failed',
      message: '操作失败，请稍后再试'
    };
  }
}

// 2. 在usePhotoWallHandlers中调用
const handleAsyncAction = useCallback(async (data) => {
  const result = await PhotoWallBusiness.handleAsyncOperation(data);

  if (result.success) {
    // 成功处理
  } else {
    openErrorModal('操作失败', result.message);
  }
}, [openErrorModal]);
```

### 确认对话框模式

```javascript
const handleDeleteWithConfirm = useCallback((item) => {
  const { title, message } = PhotoWallBusiness.generateDeleteConfirmation(item);

  openConfirmModal(title, message, async () => {
    await PhotoWallBusiness.handleDelete(item);
  });
}, [openConfirmModal]);
```

## 测试指南

### 测试业务逻辑

```javascript
import { PhotoWallBusiness } from '../business/photoWallBusiness';

describe('PhotoWallBusiness', () => {
  describe('validateDeletePermission', () => {
    it('should allow owner to delete', () => {
      const photo = { userId: 'user1', isViolated: false };
      const result = PhotoWallBusiness.validateDeletePermission(
        photo, 'user1', false
      );

      expect(result.canDelete).toBe(true);
      expect(result.needsReason).toBe(false);
    });

    it('should require reason for admin deleting others photo', () => {
      const photo = { userId: 'user1', isViolated: false };
      const result = PhotoWallBusiness.validateDeletePermission(
        photo, 'admin', true
      );

      expect(result.canDelete).toBe(true);
      expect(result.needsReason).toBe(true);
    });
  });
});
```

### 测试Hooks

```javascript
import { renderHook, act } from '@testing-library/react-hooks';
import { usePhotoWallModals } from '../hooks/usePhotoWallModals';

describe('usePhotoWallModals', () => {
  it('should manage modal state correctly', () => {
    const { result } = renderHook(() => usePhotoWallModals());

    expect(result.current.isManagementOpen).toBe(false);

    act(() => {
      result.current.openManagement();
    });

    expect(result.current.isManagementOpen).toBe(true);

    act(() => {
      result.current.closeManagement();
    });

    expect(result.current.isManagementOpen).toBe(false);
  });
});
```

## 最佳实践

### ✅ 推荐做法

1. **业务逻辑放在PhotoWallBusiness中**
   ```javascript
   // ✅ 好
   PhotoWallBusiness.validatePermission(...)

   // ❌ 不好
   if (photo.userId === currentUserId || isAdmin) { ... }
   ```

2. **使用useCallback优化性能**
   ```javascript
   // ✅ 好
   const handleClick = useCallback(() => {
     // ...
   }, [dependencies]);

   // ❌ 不好
   const handleClick = () => { ... };
   ```

3. **状态管理集中化**
   ```javascript
   // ✅ 好：使用usePhotoWallModals
   const { openErrorModal } = usePhotoWallModals();

   // ❌ 不好：在组件中直接管理
   const [errorModal, setErrorModal] = useState({...});
   ```

4. **清晰的命名**
   ```javascript
   // ✅ 好
   handlePhotoDelete
   validateDeletePermission

   // ❌ 不好
   delete
   check
   ```

### ❌ 避免的做法

1. **不要在UI组件中写业务逻辑**
   ```javascript
   // ❌ 不好
   const handleDelete = () => {
     if (isAdmin && photo.userId !== currentUserId) {
       // 业务逻辑...
     }
   };
   ```

2. **不要跨层调用**
   ```javascript
   // ❌ 不好：UI直接调用Service
   photoWallService.deletePhoto(...)

   // ✅ 好：通过Handler调用
   handlePhotoDelete(...)
   ```

3. **不要在业务逻辑层使用React特性**
   ```javascript
   // ❌ 不好
   static handleSomething() {
     useState(...) // 业务逻辑层不应使用React hooks
   }
   ```

## 调试技巧

### 启用日志

业务逻辑层已经集成了logger，可以在控制台查看详细日志：

```javascript
// 在PhotoWallBusiness中
logger.log('📸 照片上传成功:', result);
logger.error('📸 照片上传失败:', error);
```

### 断点调试

推荐的断点位置：

1. **业务逻辑层**: `business/photoWallBusiness.js` 中的各个方法
2. **事件处理器**: `hooks/usePhotoWallHandlers.js` 中的各个handler
3. **状态更新**: `hooks/usePhotoWall.js` 中的socket事件处理器

## 性能优化

### 已实现的优化

1. ✅ 所有事件处理器使用useCallback
2. ✅ 模态框状态集中管理，减少重渲染
3. ✅ 业务逻辑与UI分离，可独立优化

### 未来可优化的方向

1. 使用React.memo优化子组件
2. 使用useMemo缓存计算结果
3. 实现虚拟滚动（照片数量很大时）

## 常见问题

### Q: 如何添加新的照片操作？

A: 按照以下步骤：
1. 在`PhotoWallBusiness`中添加业务逻辑方法
2. 在`usePhotoWallHandlers`中添加事件处理器
3. 在`PhotoWall.jsx`或子组件中使用

### Q: 如何修改权限验证规则？

A: 直接修改`PhotoWallBusiness`中的`validateXxxPermission`方法即可。

### Q: 如何添加新的模态框？

A: 在`usePhotoWallModals`中添加状态和操作方法。

### Q: 业务逻辑层可以调用React hooks吗？

A: 不可以。业务逻辑层是纯JavaScript类，不依赖React。

## 总结

这个架构的核心思想是**关注点分离**：

- **PhotoWallBusiness**: 业务规则和逻辑
- **usePhotoWallHandlers**: 连接UI和业务逻辑
- **usePhotoWallModals**: 模态框状态管理
- **usePhotoWall**: 核心数据状态管理
- **PhotoWall.jsx**: UI渲染

遵循这个架构，可以让代码更加清晰、易于维护和测试。
