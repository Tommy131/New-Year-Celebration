import React, { useRef, useState } from "react";
import { Pin, PinOff, Trash2, Eye, Maximize2, Minimize2, RotateCw, RotateCcw } from "lucide-react";
import { Modal } from "../../ui/common/Modal";
import Image404Placeholder from "./Image404Placeholder";

export default function PhotoItem({
  photo,
  isOwner,
  onUpdate,
  onDelete,
  onView,
  onModalChange
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [showRotateModal, setShowRotateModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [tempRotation, setTempRotation] = useState(photo.rotate || 0);
  const [imageError, setImageError] = useState(false);
  const dragStartPos = useRef({ x: 0, y: 0 });
  const longPressTimer = useRef(null);
  const hasMoved = useRef(false);

  // 通知父组件模态框状态变化
  React.useEffect(() => {
    const hasModal = showRotateModal || showDeleteModal;
    if (onModalChange) {
      onModalChange(hasModal);
    }

    // 组件卸载时重置状态
    return () => {
      if (onModalChange) {
        onModalChange(false);
      }
    };
  }, [showRotateModal, showDeleteModal, onModalChange]);

  const handleMouseDown = (e) => {
    // 总是阻止事件冒泡到photo-wall，避免触发上传
    e.stopPropagation();

    // 如果点击的是控制按钮，不处理
    if (e.target.closest('.photo-controls')) {
      return;
    }

    if (photo.fixed) {
      // 固定的照片只能查看
      return;
    }

    if (!isOwner) {
      // 非所有者只能查看
      return;
    }

    hasMoved.current = false;

    // 设置长按定时器
    longPressTimer.current = setTimeout(() => {
      if (!hasMoved.current) {
        // 长按且没有移动，触发旋转模态框
        setTempRotation(photo.rotate || 0);
        setShowRotateModal(true);
      }
    }, 500);

    // 记录拖拽起始位置
    dragStartPos.current = {
      x: e.clientX - photo.x,
      y: e.clientY - photo.y,
      startX: e.clientX,
      startY: e.clientY
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  const handleMouseMove = (e) => {
    // 计算移动距离
    const dist = Math.sqrt(
      Math.pow(e.clientX - dragStartPos.current.startX, 2) +
      Math.pow(e.clientY - dragStartPos.current.startY, 2)
    );

    // 如果移动超过5px，标记为已移动并取消长按
    if (dist > 5) {
      hasMoved.current = true;

      if (longPressTimer.current) {
        clearTimeout(longPressTimer.current);
        longPressTimer.current = null;
      }

      if (!isDragging) {
        setIsDragging(true);
      }
    }

    // 如果正在拖拽，更新位置
    if (isDragging || hasMoved.current) {
      const newX = e.clientX - dragStartPos.current.x;
      const newY = e.clientY - dragStartPos.current.y;
      onUpdate(photo.id, { x: newX, y: newY });
    }
  };

  const handleMouseUp = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }

    setIsDragging(false);

    // 延迟重置hasMoved，避免拖动结束后立即触发点击
    setTimeout(() => {
      hasMoved.current = false;
    }, 100);

    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', handleMouseUp);
  };

  // 触摸事件处理
  const handleTouchStart = (e) => {
    // 总是阻止事件冒泡
    e.stopPropagation();

    // 如果点击的是控制按钮，不处理
    if (e.target.closest('.photo-controls')) {
      return;
    }

    if (photo.fixed || !isOwner) {
      return;
    }

    hasMoved.current = false;
    const touch = e.touches[0];

    // 设置长按定时器
    longPressTimer.current = setTimeout(() => {
      if (!hasMoved.current) {
        setTempRotation(photo.rotate || 0);
        setShowRotateModal(true);
      }
    }, 500);

    // 记录触摸起始位置
    dragStartPos.current = {
      x: touch.clientX - photo.x,
      y: touch.clientY - photo.y,
      startX: touch.clientX,
      startY: touch.clientY
    };
  };

  const handleTouchMove = (e) => {
    const touch = e.touches[0];

    // 计算移动距离
    const dist = Math.sqrt(
      Math.pow(touch.clientX - dragStartPos.current.startX, 2) +
      Math.pow(touch.clientY - dragStartPos.current.startY, 2)
    );

    // 如果移动超过5px，标记为已移动并取消长按
    if (dist > 5) {
      hasMoved.current = true;

      if (longPressTimer.current) {
        clearTimeout(longPressTimer.current);
        longPressTimer.current = null;
      }

      if (!isDragging) {
        setIsDragging(true);
      }

      // 阻止页面滚动
      e.preventDefault();
    }

    // 如果正在拖拽，更新位置
    if (isDragging || hasMoved.current) {
      const newX = touch.clientX - dragStartPos.current.x;
      const newY = touch.clientY - dragStartPos.current.y;
      onUpdate(photo.id, { x: newX, y: newY });
    }
  };

  const handleTouchEnd = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }

    setIsDragging(false);

    // 延迟重置hasMoved
    setTimeout(() => {
      hasMoved.current = false;
    }, 100);
  };

  const handleRotate = (degrees) => {
    setTempRotation(prev => prev + degrees);
  };

  const confirmRotation = () => {
    onUpdate(photo.id, { rotate: tempRotation });
    setShowRotateModal(false);
  };

  const changeScale = (delta, e) => {
    e.stopPropagation();

    // 固定的照片不能缩放
    if (photo.fixed) {
      return;
    }

    const currentScale = photo.scale || 1;
    const newScale = Math.min(2, Math.max(0.5, currentScale + delta));
    onUpdate(photo.id, { scale: newScale });
  };

  const toggleFix = (e) => {
    e.stopPropagation();
    onUpdate(photo.id, { fixed: !photo.fixed });
  };

  const handleDeleteClick = (e) => {
    e.stopPropagation();
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    onDelete(photo.id);
    setShowDeleteModal(false);
  };

  return (
    <>
      <div
        className={`photo-item ${photo.fixed ? 'fixed' : ''} ${isDragging ? 'dragging' : ''}`}
        style={{
          transform: `translate3d(${photo.x}px, ${photo.y}px, 0) rotate(${photo.rotate || 0}deg) scale(${photo.scale || 1})`,
          zIndex: isDragging ? 100 : (photo.fixed ? 5 : 10),
          cursor: photo.fixed ? 'pointer' : (isOwner ? 'grab' : 'pointer')
        }}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div className="polaroid" onClick={(e) => {
          e.stopPropagation();
          // 如果刚刚拖动过，不触发查看
          if (!hasMoved.current) {
            onView();
          }
        }}>
          {imageError ? (
            <div className="w-full h-full flex items-center justify-center bg-gray-900">
              <Image404Placeholder />
            </div>
          ) : (
            <img
              src={photo.url}
              alt={photo.thoughts}
              draggable="false"
              onError={() => setImageError(true)}
            />
          )}
          {photo.thoughts && (
            <div className="polaroid-caption">{photo.thoughts}</div>
          )}
        </div>

        <div className="photo-controls">
          <button className="photo-control-btn" title="查看详情" onClick={(e) => { e.stopPropagation(); onView(); }}>
            <Eye size={16} />
          </button>
          {isOwner && (
            <>
              {!photo.fixed && (
                <>
                  <button className="photo-control-btn" title="放大" onClick={(e) => changeScale(0.1, e)}>
                    <Maximize2 size={16} />
                  </button>
                  <button className="photo-control-btn" title="缩小" onClick={(e) => changeScale(-0.1, e)}>
                    <Minimize2 size={16} />
                  </button>
                </>
              )}
              <button className="photo-control-btn" title={photo.fixed ? "解锁位置" : "固定位置"} onClick={toggleFix}>
                {photo.fixed ? <PinOff size={16} /> : <Pin size={16} />}
              </button>
              <button className="photo-control-btn" title="删除" onClick={handleDeleteClick}>
                <Trash2 size={16} />
              </button>
            </>
          )}
        </div>
      </div>

      {/* 旋转模态框 */}
      {showRotateModal && (
        <Modal
          isOpen={showRotateModal}
          onClose={() => setShowRotateModal(false)}
          title="调整照片角度"
        >
          <div className="flex flex-col items-center gap-6 py-4">
            {/* 预览区域 */}
            <div className="relative w-full max-w-md aspect-square bg-black/20 rounded-xl overflow-hidden flex items-center justify-center">
              <div
                style={{
                  transform: `rotate(${tempRotation}deg) scale(${photo.scale || 1})`,
                  transition: 'transform 0.3s ease'
                }}
                className="max-w-full max-h-full"
              >
                <img
                  src={photo.url}
                  alt={photo.thoughts}
                  className="max-w-full max-h-full object-contain"
                  style={{ maxHeight: '400px' }}
                />
              </div>
            </div>

            {/* 旋转角度显示 */}
            <div className="text-white text-lg font-bold">
              {tempRotation.toFixed(0)}°
            </div>

            {/* 旋转按钮 */}
            <div className="flex items-center gap-4">
              <button
                onClick={() => handleRotate(-15)}
                className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-6 py-3 rounded-xl transition-all border border-white/20"
              >
                <RotateCcw size={20} className="text-white" />
                <span className="text-white font-medium">向左旋转</span>
              </button>

              <button
                onClick={() => setTempRotation(0)}
                className="bg-white/10 hover:bg-white/20 px-4 py-3 rounded-xl transition-all border border-white/20 text-white text-sm"
              >
                重置
              </button>

              <button
                onClick={() => handleRotate(15)}
                className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-6 py-3 rounded-xl transition-all border border-white/20"
              >
                <span className="text-white font-medium">向右旋转</span>
                <RotateCw size={20} className="text-white" />
              </button>
            </div>

            {/* 确认按钮 */}
            <button
              onClick={confirmRotation}
              className="w-full bg-gradient-to-r from-red-500 to-orange-500 text-white py-3 rounded-xl font-bold hover:opacity-90 transition-opacity"
            >
              确认调整
            </button>
          </div>
        </Modal>
      )}

      {/* 删除确认模态框 */}
      {showDeleteModal && (
        <Modal
          isOpen={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          title="确认删除"
          type="error"
        >
          <div className="py-4">
            <p className="text-white/80 mb-6 text-center">
              确定要删除这张照片吗？此操作无法撤销。
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 bg-white/10 hover:bg-white/20 text-white py-3 rounded-xl font-medium transition-all"
              >
                取消
              </button>
              <button
                onClick={confirmDelete}
                className="flex-1 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white py-3 rounded-xl font-bold transition-all"
              >
                确认删除
              </button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
