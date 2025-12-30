import React, { useState, useRef } from 'react';
import { Pin, PinOff, Trash2, Eye, Maximize2, Minimize2, ShieldAlert, ShieldCheck, RotateCw } from "lucide-react";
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
  onRotateRequest,
  onDeleteRequest,
}) {
  const [imageError, setImageError] = useState(false);
  const [isApplyingNewAnimation, setIsApplyingNewAnimation] = useState(photo.isNew || false);
  const [showControls, setShowControls] = useState(false); // 移动端功能栏显示状态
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

  // 使用拖拽hook处理所有拖拽逻辑（长按移动或长按查看详情）
  const {
    isDragging,
    hasMoved,
    handleMouseDown,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd
  } = usePhotoDrag(photo, isOwner, onUpdate, () => {
    // 长按触发：如果是owner则移动，否则查看详情
    if (!isOwner && onView) {
      onView();
    }
  }, photoItemRef);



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
    // 触发删除请求回调
    if (onDeleteRequest) {
      onDeleteRequest();
    }
  };

  const handleRotateClick = (e) => {
    e.stopPropagation();
    // 触发旋转请求回调
    if (onRotateRequest) {
      onRotateRequest();
    }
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

          // 如果刚刚拖动过，不触发任何操作
          if (hasMoved.current) return;

          // 检测是否为移动设备
          const isMobile = window.matchMedia('(hover: none) and (pointer: coarse)').matches;

          if (isMobile) {
            // 移动设备：切换功能栏显示状态
            setShowControls(prev => !prev);
          } else {
            // PC设备：直接查看详情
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

              <SecureImage
                src={photo.imageData || photo.url}
                alt={photo.thoughts}
                onLoad={() => setImageError(false)}
                onError={() => setImageError(true)}
                showWatermark={false}
              />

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

        <div className={`photo-controls ${showControls ? 'show-mobile' : ''}`}>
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
                  <button className="photo-control-btn" title="旋转" onClick={handleRotateClick}>
                    <RotateCw size={16} />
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
    </>
  );
}
