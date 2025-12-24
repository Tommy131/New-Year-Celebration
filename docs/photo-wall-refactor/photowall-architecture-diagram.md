# 照片墙组件架构图

## 整体架构

```
┌─────────────────────────────────────────────────────────────────┐
│                         PhotoWall.jsx                           │
│                        (UI渲染层)                               │
│  职责：组合Hooks、渲染UI、管理副作用                              │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ 使用
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                         Hooks层                                 │
├─────────────────────────────────────────────────────────────────┤
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────┐    │
│  │ usePhotoWall     │  │usePhotoWallModals│  │usePhotoWall  │    │
│  │                  │  │                  │  │Handlers      │    │
│  │ 核心状态管理      │  │ 模态框状态管理    │  │ 事件处理器    │    │
│  └──────────────────┘  └──────────────────┘  └──────────────┘    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ 调用
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    PhotoWallBusiness                            │
│                    (业务逻辑层)                                  │
│  职责：权限验证、业务处理、辅助工具                                │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ 使用
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    photoWallService                             │
│                    (服务层)                                     │
│  职责：Socket通信、API调用                                       │
└─────────────────────────────────────────────────────────────────┘
```

## 数据流向

### 用户操作流程

```
用户点击
    ↓
PhotoWall.jsx (UI层)
    ↓
handleXxx (usePhotoWallHandlers)
    ↓
PhotoWallBusiness.validateXxxPermission (权限验证)
    ↓
PhotoWallBusiness.handleXxx (业务处理)
    ↓
photoWallService.xxx (API调用)
    ↓
Socket事件广播
    ↓
usePhotoWall (状态更新)
    ↓
PhotoWall.jsx (UI重新渲染)
```

### 状态更新流程

```
Socket事件
    ↓
usePhotoWall (事件监听)
    ↓
photoEventHandlers (事件处理)
    ↓
setPhotos / setActivePhoto (状态更新)
    ↓
PhotoWall.jsx (自动重新渲染)
```

## 模块职责详解

### 1. PhotoWall.jsx (UI层)

```
┌─────────────────────────────────────┐
│         PhotoWall.jsx               │
├─────────────────────────────────────┤
│ 职责：                              │
│ • 组合各种Hooks                     │
│ • 渲染UI组件                        │
│ • 管理副作用(useEffect)             │
│                                     │
│ 不包含：                            │
│ • 业务逻辑                          │
│ • 权限验证                          │
│ • 数据处理                          │
└─────────────────────────────────────┘
```

### 2. usePhotoWall (核心状态管理)

```
┌─────────────────────────────────────┐
│       usePhotoWall.js               │
├─────────────────────────────────────┤
│ 职责：                              │
│ • 管理照片列表状态                  │
│ • 监听Socket事件                    │
│ • 提供基础操作方法                  │
│                                     │
│ 提供：                              │
│ • photos (照片列表)                 │
│ • activePhoto (当前照片)            │
│ • 各种状态设置器                    │
│ • 基础操作方法                      │
└─────────────────────────────────────┘
```

### 3. usePhotoWallModals (模态框管理)

```
┌─────────────────────────────────────┐
│    usePhotoWallModals.js            │
├─────────────────────────────────────┤
│ 职责：                              │
│ • 管理所有模态框状态                │
│ • 提供打开/关闭方法                 │
│                                     │
│ 管理的模态框：                      │
│ • 管理面板                          │
│ • 理由输入模态框                    │
│ • 确认模态框                        │
│ • 错误提示模态框                    │
└─────────────────────────────────────┘
```

### 4. usePhotoWallHandlers (事件处理器)

```
┌─────────────────────────────────────┐
│   usePhotoWallHandlers.js           │
├─────────────────────────────────────┤
│ 职责：                              │
│ • 连接UI和业务逻辑                  │
│ • 处理用户交互事件                  │
│ • 调用业务逻辑层                    │
│                                     │
│ 提供的处理器：                      │
│ • handlePhotoUpload                 │
│ • handlePhotoDelete                 │
│ • handlePhotoViolate                │
│ • handlePhotoUpdate                 │
│ • handlePhotoLike                   │
│ • handleCommentAdd                  │
│ • handleCommentDelete               │
│ • handlePhotoView                   │
│ • handleWallClick                   │
└─────────────────────────────────────┘
```

### 5. PhotoWallBusiness (业务逻辑层)

```
┌─────────────────────────────────────┐
│    PhotoWallBusiness.js             │
├─────────────────────────────────────┤
│ 职责：                              │
│ • 权限验证                          │
│ • 业务规则处理                      │
│ • 数据处理                          │
│                                     │
│ 特点：                              │
│ • 纯JavaScript类                    │
│ • 不依赖React                       │
│ • 可独立测试                        │
│                                     │
│ 主要方法：                          │
│ • validateXxxPermission             │
│ • handleXxx                         │
│ • generateXxxConfirmation           │
└─────────────────────────────────────┘
```

## 交互流程示例

### 示例1：删除照片

```
1. 用户点击删除按钮
   PhotoWall.jsx: onClick={() => handlePhotoDelete(photo)}

2. 事件处理器处理
   usePhotoWallHandlers: handlePhotoDelete(photo)

3. 权限验证
   PhotoWallBusiness.validateBatchDeletePermission(...)
   返回: { canDelete: true, needsReason: true }

4. 打开理由输入框
   openDeleteReasonModal(photo)

5. 用户输入理由并确认
   handleReasonConfirm(reason, modalState)

6. 执行删除
   PhotoWallBusiness.handleBatchPhotoDelete([photo], reason)

7. 调用服务层
   photoWallService.deletePhoto(id, url, reason)

8. Socket广播
   服务器广播 'photo_deleted' 事件

9. 状态更新
   usePhotoWall: photoEventHandlers['photo_deleted']
   setPhotos(prev => prev.filter(p => p.id !== id))

10. UI重新渲染
    PhotoWall.jsx 自动重新渲染
```

### 示例2：上传照片

```
1. 用户选择照片并点击上传
   PhotoWall.jsx: handlePhotoUpload(photoData)

2. 事件处理器处理
   usePhotoWallHandlers: handlePhotoUpload(photoData)

3. 业务处理
   PhotoWallBusiness.handlePhotoUpload(photoData, photos)
   - 计算不重叠位置
   - 上传到服务器

4. 调用服务层
   photoWallService.uploadPhoto(file, time, thoughts, x, y)

5. 处理结果
   if (result.success) {
     关闭上传面板
   } else {
     显示错误信息
   }

6. Socket广播
   服务器广播 'photo_added' 事件

7. 状态更新
   usePhotoWall: photoEventHandlers['photo_added']
   setPhotos(prev => [...prev, photo])
   播放相机音效
   显示闪光灯效果

8. UI重新渲染
   PhotoWall.jsx 自动重新渲染
```

## 依赖关系图

```
PhotoWall.jsx
    ├── useAuth (认证)
    ├── useSound (音效)
    ├── usePhotoWall (核心状态)
    │   ├── useSocketEvent (Socket监听)
    │   └── photoWallService (API调用)
    ├── usePhotoWallModals (模态框)
    └── usePhotoWallHandlers (事件处理)
        └── PhotoWallBusiness (业务逻辑)
            └── photoWallService (API调用)
```

## 文件组织结构

```
photo-wall/
│
├── business/                    # 业务逻辑层
│   └── photoWallBusiness.js    # 纯JavaScript业务逻辑
│
├── hooks/                       # Hooks层
│   ├── usePhotoWall.js         # 核心状态管理
│   ├── usePhotoDrag.js         # 拖拽功能
│   ├── usePhotoWallModals.js   # 模态框管理
│   └── usePhotoWallHandlers.js # 事件处理器
│
├── components/                  # 子组件
│   ├── PhotoItem.jsx
│   ├── PhotoViewerModal.jsx
│   ├── PhotoManagementPanel.jsx
│   ├── UploadPanel.jsx
│   └── ...
│
├── services/                    # 服务层
│   └── photoWallService.js     # API调用
│
├── utils/                       # 工具函数
│   └── photoOverlapUtils.js    # 位置计算
│
├── constants/                   # 常量配置
│   └── photoWallConfig.js
│
└── PhotoWall.jsx               # 主组件 (UI层)
```

## 性能优化策略

```
┌─────────────────────────────────────┐
│         性能优化点                  │
├─────────────────────────────────────┤
│                                     │
│ 1. useCallback                      │
│    所有事件处理器都使用useCallback │
│                                     │
│ 2. 状态管理                         │
│    集中管理，减少重渲染             │
│                                     │
│ 3. 代码分割                         │
│    业务逻辑可按需加载               │
│                                     │
│ 4. 纯函数                           │
│    业务逻辑层使用纯函数             │
│                                     │
│ 5. 依赖优化                         │
│    精确的依赖数组                   │
│                                     │
└─────────────────────────────────────┘
```

## 测试策略

```
┌─────────────────────────────────────┐
│         测试层次                    │
├─────────────────────────────────────┤
│                                     │
│ 单元测试                            │
│ └── PhotoWallBusiness (纯函数)     │
│                                     │
│ Hook测试                            │
│ ├── usePhotoWallModals             │
│ └── usePhotoWallHandlers           │
│                                     │
│ 组件测试                            │
│ └── PhotoWall.jsx                  │
│                                     │
│ 集成测试                            │
│ └── 完整的用户流程                 │
│                                     │
│ E2E测试                             │
│ └── 端到端用户场景                 │
│                                     │
└─────────────────────────────────────┘
```

## 扩展性设计

### 添加新功能的步骤

```
1. 业务逻辑层
   PhotoWallBusiness.js
   ├── 添加权限验证方法
   └── 添加业务处理方法

2. 事件处理层
   usePhotoWallHandlers.js
   └── 添加事件处理器

3. UI层
   PhotoWall.jsx
   └── 使用新的处理器
```

### 修改现有功能的步骤

```
1. 只修改业务规则
   └── 修改 PhotoWallBusiness.js

2. 只修改UI
   └── 修改 PhotoWall.jsx

3. 添加新状态
   └── 修改 usePhotoWall.js
```

## 总结

这个架构的核心优势：

1. **清晰的分层** - 每层职责明确
2. **松耦合** - 各层之间依赖抽象
3. **高内聚** - 相关功能集中管理
4. **易测试** - 每层都可独立测试
5. **易扩展** - 添加新功能不影响现有代码
6. **易维护** - 修改影响范围小

遵循这个架构，可以保证代码的长期可维护性和可扩展性。
