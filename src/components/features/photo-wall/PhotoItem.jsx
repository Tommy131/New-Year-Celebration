import React, { useState, useRef } from 'react';
import { Pin, PinOff, Trash2, Eye, Maximize2, Minimize2, ShieldAlert, ShieldCheck, RotateCcw, RotateCw } from "lucide-react";
import { Modal } from "../../ui/common/Modal";
import Image404Placeholder from "./Image404Placeholder";
import ViolationPlaceholder from "./ViolationPlaceholder";
import { usePhotoDrag } from "./hooks/usePhotoDrag";
import { SecureImage } from "../../ui/common/SecureImage";

export default function PhotoItem({
  photo,
  isOwner,
  isAdmin,
  isHighlighted,
  onUpdate,
  onDelete,
  onViolate,
  onView,
  onModalChange,
}) {
  const [showRotateModal, setShowRotateModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [tempRotation, setTempRotation] = useState(photo.rotate || 0);
  const [imageError, setImageError] = useState(false);
  const [isApplyingNewAnimation, setIsApplyingNewAnimation] = useState(photo.isNew || false);
  const photoItemRef = useRef(null);

  // 如果是新照片，显示动画后重置标志
  React.useEffect(() => {
    if (photo.isNew) {
      const timer = setTimeout(() => {
        setIsApplyingNewAnimation(false);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [photo.isNew]);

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
  }, photoItemRef);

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

  React.useEffect(() => {
    const element = photoItemRef.current;
    if (!element) return;

    // 添加非passive的touch监听器以支持preventDefault
    element.addEventListener('touchstart', handleTouchStart, { passive: false });
    element.addEventListener('touchmove', handleTouchMove, { passive: false });
    element.addEventListener('touchend', handleTouchEnd, { passive: false });

    return () => {
      element.removeEventListener('touchstart', handleTouchStart);
      element.removeEventListener('touchmove', handleTouchMove);
      element.removeEventListener('touchend', handleTouchEnd);
    };
  }, [handleTouchStart, handleTouchMove, handleTouchEnd]);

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
        ref={photoItemRef}
        className={`photo-item ${photo.fixed ? 'fixed' : ''} ${isDragging ? 'dragging' : ''} ${isHighlighted ? 'highlighted' : ''} ${isApplyingNewAnimation ? 'new-photo-animation' : ''}`}
        style={{
          transform: isApplyingNewAnimation
            ? `translate3d(${photo.x}px, ${photo.y}px, 0) rotate(${photo.rotate || 0}deg) scale(${photo.scale || 1})`
            : `translate3d(${photo.x}px, ${photo.y}px, 0) rotate(${photo.rotate || 0}deg) scale(${isHighlighted ? (photo.scale || 1) * 1.05 : (photo.scale || 1)})`,
          zIndex: isDragging || isHighlighted ? 100 : (photo.fixed ? 5 : 10),
          boxShadow: isHighlighted ? '0 0 0 4px #ef4444, 0 20px 50px rgba(239, 68, 68, 0.4)' : undefined,
          cursor: photo.fixed ? 'pointer' : (isOwner ? 'grab' : 'pointer'),
          '--initial-x': `${photo.x}px`
        }}
        onMouseDown={handleMouseDown}
      >
        <div className="polaroid" onClick={(e) => {
          e.stopPropagation();
          // 如果照片违规且不是管理员，禁止查看
          if (photo.isViolated && !isAdmin) return;

          // 如果刚刚拖动过，不触发查看
          if (!hasMoved.current) {
            onView();
          }
        }}>
          {photo.isViolated && !isAdmin ? (
            <div className="w-full h-full flex items-center justify-center bg-gray-900 aspect-[4/3]">
              <ViolationPlaceholder />
            </div>
          ) : imageError ? (
            <div className="w-full h-full flex items-center justify-center bg-gray-900">
              <Image404Placeholder />
            </div>
          ) : (
            <div className="relative group/img">
              {photo.imageData ? (
                <SecureImage
                  src={photo.imageData}
                  alt={photo.thoughts}
                  onLoad={() => setImageError(false)}
                  onError={() => setImageError(true)}
                  showWatermark={false}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gray-100">
                  <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
                </div>
              )}
              {photo.isViolated && isAdmin && (
                <div className="absolute inset-0 bg-red-500/20 flex flex-col items-center justify-center backdrop-blur-[2px] opacity-0 group-hover/img:opacity-100 transition-opacity">
                  <ShieldAlert size={40} className="text-white drop-shadow-lg mb-2" />
                  <span className="text-white text-[10px] font-bold bg-red-600 px-2 py-0.5 rounded shadow-lg">违规 (仅管理可见)</span>
                </div>
              )}
            </div>
          )}
          {(photo.thoughts && (!photo.isViolated || isAdmin)) && (
            <div className="polaroid-caption">{photo.thoughts}</div>
          )}
          {photo.isViolated && !isAdmin && (
            <div className="polaroid-caption text-red-500 font-bold">内容违规</div>
          )}
        </div>

        <div className="photo-controls">
          <button className="photo-control-btn" title="查看详情" onClick={(e) => { e.stopPropagation(); onView(); }}>
            <Eye size={16} />
          </button>
          {isAdmin && (
            <button
              className={`photo-control-btn ${photo.isViolated ? 'text-green-400 bg-green-400/10' : 'text-orange-400 bg-orange-400/10'}`}
              title={photo.isViolated ? "恢复正常" : "标记违规"}
              onClick={(e) => { e.stopPropagation(); onViolate(); }}
            >
              {photo.isViolated ? <ShieldCheck size={16} /> : <ShieldAlert size={16} />}
            </button>
          )}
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

            {/* 旋转滑块 */}
            <div className="w-full px-6">
              <input
                type="range"
                min="-180"
                max="180"
                step="1"
                value={tempRotation}
                onChange={(e) => setTempRotation(parseInt(e.target.value))}
                className="w-full h-2 rounded-lg appearance-none cursor-pointer accent-red-500"
                style={{
                  background: tempRotation > 0
                    ? `linear-gradient(to right, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.1) 50%, #ef4444 50%, #ef4444 ${50 + (tempRotation / 360) * 100}%, rgba(255, 255, 255, 0.1) ${50 + (tempRotation / 360) * 100}%, rgba(255, 255, 255, 0.1) 100%)`
                    : tempRotation < 0
                      ? `linear-gradient(to right, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.1) ${50 + (tempRotation / 360) * 100}%, #3b82f6 ${50 + (tempRotation / 360) * 100}%, #3b82f6 50%, rgba(255, 255, 255, 0.1) 50%, rgba(255, 255, 255, 0.1) 100%)`
                      : 'rgba(255, 255, 255, 0.1)'
                }}
              />
              <div className="flex justify-between mt-2 text-white/40 text-xs">
                <span>-180°</span>
                <span>0°</span>
                <span>180°</span>
              </div>
            </div>

            {/* 快速调节按钮 */}
            <div className="flex items-center gap-4">
              <button
                onClick={() => handleRotate(-15)}
                className="p-3 bg-white/10 hover:bg-white/20 rounded-xl transition-all border border-white/20 text-white"
                title="向左旋转15°"
              >
                <RotateCcw size={20} />
              </button>

              <button
                onClick={() => setTempRotation(0)}
                className="bg-white/10 hover:bg-white/20 px-6 py-3 rounded-xl transition-all border border-white/20 text-white font-medium"
              >
                还原角度
              </button>

              <button
                onClick={() => handleRotate(15)}
                className="p-3 bg-white/10 hover:bg-white/20 rounded-xl transition-all border border-white/20 text-white"
                title="向右旋转15°"
              >
                <RotateCw size={20} />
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
