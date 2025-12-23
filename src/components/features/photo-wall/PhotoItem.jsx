import React, { useRef, useState, useEffect } from "react";
import { RotateCcw, Pin, PinOff, Trash2, Eye, Maximize2, Minimize2 } from "lucide-react";

export default function PhotoItem({
  photo,
  isOwner,
  onUpdate,
  onDelete,
  onView
}) {
  const [mode, setMode] = useState('none'); // 'drag', 'rotate'
  const startPos = useRef({ x: 0, y: 0, rotate: 0 });
  const longPressTimer = useRef(null);

  const handleMouseDown = (e) => {
    if (photo.fixed) return;

    // Start long press timer for rotation mode
    longPressTimer.current = setTimeout(() => {
      setMode('rotate');
      startPos.current = {
        clientX: e.clientX,
        rotate: photo.rotate || 0
      };
    }, 500);

    // Initial drag setup
    startPos.current = {
      ...startPos.current,
      x: e.clientX - photo.x,
      y: e.clientY - photo.y
    };

    const onMouseMove = (moveEvent) => {
      // If we move enough, clear the long press timer (it's a drag, not a rotate-to-be)
      // Unless we are already in rotate mode
      if (longPressTimer.current) {
        const dist = Math.sqrt(
          Math.pow(moveEvent.clientX - e.clientX, 2) +
          Math.pow(moveEvent.clientY - e.clientY, 2)
        );
        if (dist > 5) {
          clearTimeout(longPressTimer.current);
          longPressTimer.current = null;
          setMode('drag');
        }
      }

      if (mode === 'rotate' || (!longPressTimer.current && mode !== 'drag')) {
        // This is messy in a single mousemove, so we wait for the mode to be set
      }
    };

    // We'll use a better approach for the specialized modes
    document.addEventListener('mousemove', handleGlobalMouseMove);
    document.addEventListener('mouseup', handleGlobalMouseUp);
  };

  const handleGlobalMouseMove = (e) => {
    // Determine mode if not set
    if (!mode || mode === 'none') {
      const dist = Math.sqrt(
        Math.pow(e.clientX - (startPos.current.x + photo.x), 2) +
        Math.pow(e.clientY - (startPos.current.y + photo.y), 2)
      );
      // If moved before long press, it's a drag
      if (dist > 5) {
        if (longPressTimer.current) {
          clearTimeout(longPressTimer.current);
          longPressTimer.current = null;
        }
        setMode('drag');
      }
    }

    if (mode === 'drag') {
      const newX = e.clientX - startPos.current.x;
      const newY = e.clientY - startPos.current.y;
      onUpdate(photo.id, { x: newX, y: newY });
    } else if (mode === 'rotate') {
      const deltaX = e.clientX - startPos.current.clientX;
      // Sensitivity: 1px = 1 degree
      onUpdate(photo.id, { rotate: startPos.current.rotate + deltaX });
    }
  };

  const handleGlobalMouseUp = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
    setMode('none');
    document.removeEventListener('mousemove', handleGlobalMouseMove);
    document.removeEventListener('mouseup', handleGlobalMouseUp);
  };

  const changeScale = (delta, e) => {
    e.stopPropagation();
    const currentScale = photo.scale || 1;
    const newScale = Math.min(2, Math.max(0.5, currentScale + delta));
    onUpdate(photo.id, { scale: newScale });
  };

  const toggleFix = (e) => {
    e.stopPropagation();
    onUpdate(photo.id, { fixed: !photo.fixed });
  };

  return (
    <div
      className={`photo-item ${photo.fixed ? 'fixed' : ''} mode-${mode}`}
      style={{
        transform: `translate3d(${photo.x}px, ${photo.y}px, 0) rotate(${photo.rotate || 0}deg) scale(${photo.scale || 1})`,
        zIndex: photo.fixed ? 5 : 10,
        transition: mode === 'none' ? 'transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275), box-shadow 0.3s' : 'none'
      }}
      onMouseDown={handleMouseDown}
    >
      <div className="polaroid" onClick={onView}>
        <img src={photo.url} alt={photo.thoughts} draggable="false" />
        {photo.thoughts && (
          <div className="polaroid-caption">{photo.thoughts}</div>
        )}
        {mode === 'rotate' && (
          <div className="rotate-indicator">旋转中...</div>
        )}
      </div>

      <div className="photo-controls">
        <button className="photo-control-btn" title="查看详情" onClick={(e) => { e.stopPropagation(); onView(); }}>
          <Eye size={16} />
        </button>
        {isOwner && (
          <>
            <button className="photo-control-btn" title="放大" onClick={(e) => changeScale(0.1, e)}>
              <Maximize2 size={16} />
            </button>
            <button className="photo-control-btn" title="缩小" onClick={(e) => changeScale(-0.1, e)}>
              <Minimize2 size={16} />
            </button>
            <button className="photo-control-btn" title={photo.fixed ? "解锁位置" : "固定位置"} onClick={toggleFix}>
              {photo.fixed ? <PinOff size={16} /> : <Pin size={16} />}
            </button>
            <button className="photo-control-btn" title="删除" onClick={(e) => { e.stopPropagation(); onDelete(photo.id); }}>
              <Trash2 size={16} />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
