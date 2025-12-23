import React, { useState } from "react";
import { Pin, PinOff, Trash2, Eye, Maximize2, Minimize2, RotateCw, RotateCcw } from "lucide-react";
import { Modal } from "../../ui/common/Modal";
import Image404Placeholder from "./Image404Placeholder";
import { usePhotoDrag } from "./hooks/usePhotoDrag";

export default function PhotoItem({
  photo,
  isOwner,
  onUpdate,
  onDelete,
  onView,
  onModalChange
}) {
  const [showRotateModal, setShowRotateModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [tempRotation, setTempRotation] = useState(photo.rotate || 0);
  const [imageError, setImageError] = useState(false);

  // 使用拖拽hook处理所有拖拽和长按逻辑
  const {
    isDragging,
    hasMoved,
    handleMouseDown,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd
  } = usePhotoDrag(photo, isOwner, onUpdate, () => {
    setTempRotation(photo.rotate || 0);
    setShowRotateModal(true);
  });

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
