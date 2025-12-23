import { useState, useRef } from 'react';

/**
 * 照片拖拽和长按逻辑Hook
 */
export const usePhotoDrag = (photo, isOwner, onUpdate, onOpenRotateModal) => {
  const [isDragging, setIsDragging] = useState(false);
  const dragStartPos = useRef({ x: 0, y: 0 });
  const longPressTimer = useRef(null);
  const hasMoved = useRef(false);

  // 清理定时器
  const clearLongPressTimer = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  // 开始拖拽/长按（鼠标）
  const handleMouseDown = (e) => {
    e.stopPropagation();

    if (e.target.closest('.photo-controls')) {
      return;
    }

    if (photo.fixed || !isOwner) {
      return;
    }

    hasMoved.current = false;

    // 设置长按定时器
    longPressTimer.current = setTimeout(() => {
      if (!hasMoved.current) {
        onOpenRotateModal();
      }
    }, 500);

    // 记录起始位置
    dragStartPos.current = {
      x: e.clientX - photo.x,
      y: e.clientY - photo.y,
      startX: e.clientX,
      startY: e.clientY
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  // 拖拽移动（鼠标）
  const handleMouseMove = (e) => {
    const dist = Math.sqrt(
      Math.pow(e.clientX - dragStartPos.current.startX, 2) +
      Math.pow(e.clientY - dragStartPos.current.startY, 2)
    );

    if (dist > 5) {
      hasMoved.current = true;
      clearLongPressTimer();

      if (!isDragging) {
        setIsDragging(true);
      }
    }

    if (isDragging || hasMoved.current) {
      const newX = e.clientX - dragStartPos.current.x;
      const newY = e.clientY - dragStartPos.current.y;
      onUpdate(photo.id, { x: newX, y: newY });
    }
  };

  // 结束拖拽（鼠标）
  const handleMouseUp = () => {
    clearLongPressTimer();
    setIsDragging(false);

    setTimeout(() => {
      hasMoved.current = false;
    }, 100);

    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', handleMouseUp);
  };

  // 开始拖拽/长按（触摸）
  const handleTouchStart = (e) => {
    e.stopPropagation();

    if (e.target.closest('.photo-controls')) {
      return;
    }

    if (photo.fixed || !isOwner) {
      return;
    }

    hasMoved.current = false;
    const touch = e.touches[0];

    longPressTimer.current = setTimeout(() => {
      if (!hasMoved.current) {
        onOpenRotateModal();
      }
    }, 500);

    dragStartPos.current = {
      x: touch.clientX - photo.x,
      y: touch.clientY - photo.y,
      startX: touch.clientX,
      startY: touch.clientY
    };
  };

  // 拖拽移动（触摸）
  const handleTouchMove = (e) => {
    const touch = e.touches[0];

    const dist = Math.sqrt(
      Math.pow(touch.clientX - dragStartPos.current.startX, 2) +
      Math.pow(touch.clientY - dragStartPos.current.startY, 2)
    );

    if (dist > 5) {
      hasMoved.current = true;
      clearLongPressTimer();

      if (!isDragging) {
        setIsDragging(true);
      }

      e.preventDefault();
    }

    if (isDragging || hasMoved.current) {
      const newX = touch.clientX - dragStartPos.current.x;
      const newY = touch.clientY - dragStartPos.current.y;
      onUpdate(photo.id, { x: newX, y: newY });
    }
  };

  // 结束拖拽（触摸）
  const handleTouchEnd = () => {
    clearLongPressTimer();
    setIsDragging(false);

    setTimeout(() => {
      hasMoved.current = false;
    }, 100);
  };

  return {
    isDragging,
    hasMoved,
    handleMouseDown,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd
  };
};
