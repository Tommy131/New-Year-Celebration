import { useState, useRef } from 'react';

/**
 * 照片拖拽和长按逻辑Hook
 */
export const usePhotoDrag = (photo, isOwner, onUpdate, onOpenRotateModal, elementRef) => {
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
      let newX = e.clientX - dragStartPos.current.x;
      let newY = e.clientY - dragStartPos.current.y;

      // 边界限制逻辑
      if (elementRef.current) {
        const element = elementRef.current;
        const container = element.offsetParent;
        if (container) {
          // 获取画布的实际尺寸（考虑缩放）
          const canvasScale = parseFloat(container.style.transform?.match(/scale\(([^)]+)\)/)?.[1] || 1);
          const containerW = container.clientWidth / canvasScale;
          const containerH = container.clientHeight / canvasScale;
          const elementW = element.offsetWidth;
          const elementH = element.offsetHeight;

          // 考虑照片自身缩放后的实际尺寸（transform-origin 默认是 center）
          const scale = photo.scale || 1;
          const scaledW = elementW * scale;
          const scaledH = elementH * scale;

          // 计算由于缩放导致的边缘偏移量
          const widthDiff = (scaledW - elementW) / 2;
          const heightDiff = (scaledH - elementH) / 2;

          // 钳制范围：保证缩放后的边缘不超出画布
          newX = Math.max(widthDiff + 10, Math.min(containerW - elementW - widthDiff - 10, newX));
          newY = Math.max(heightDiff + 10, Math.min(containerH - elementH - heightDiff - 10, newY));
        }
      }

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

    // 如果可以取消，拦截默认行为，防止浏览器干扰后续拖拽
    if (e.cancelable) {
      e.preventDefault();
    }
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

      // 只有当事件是可取消的，且处于移动逻辑中时才调用 preventDefault
      if (e.cancelable) {
        e.preventDefault();
      }
    }

    if (isDragging || hasMoved.current) {
      let newX = touch.clientX - dragStartPos.current.x;
      let newY = touch.clientY - dragStartPos.current.y;

      // 边界限制逻辑 (Touch)
      if (elementRef.current) {
        const element = elementRef.current;
        const container = element.offsetParent;
        if (container) {
          // 获取画布的实际尺寸（考虑缩放）
          const canvasScale = parseFloat(container.style.transform?.match(/scale\(([^)]+)\)/)?.[1] || 1);
          const containerW = container.clientWidth / canvasScale;
          const containerH = container.clientHeight / canvasScale;
          const elementW = element.offsetWidth;
          const elementH = element.offsetHeight;

          // 考虑照片自身缩放后的实际尺寸
          const scale = photo.scale || 1;
          const scaledW = elementW * scale;
          const scaledH = elementH * scale;
          const widthDiff = (scaledW - elementW) / 2;
          const heightDiff = (scaledH - elementH) / 2;

          newX = Math.max(widthDiff + 10, Math.min(containerW - elementW - widthDiff - 10, newX));
          newY = Math.max(heightDiff + 10, Math.min(containerH - elementH - heightDiff - 10, newY));
        }
      }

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
