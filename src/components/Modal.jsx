import React, { useEffect, useState } from 'react';
import { X, AlertCircle, CheckCircle, Info, AlertTriangle } from 'lucide-react';

export const Modal = ({
  isOpen,
  onClose,
  title,
  message,
  children,
  type = 'info', // 'success', 'error', 'warning', 'info'
  autoClose = false,
  autoCloseDelay = 3000
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsVisible(true);
      setTimeout(() => setIsAnimating(true), 10);

      if (autoClose) {
        const timer = setTimeout(() => {
          handleClose();
        }, autoCloseDelay);
        return () => clearTimeout(timer);
      }
    } else {
      setIsAnimating(false);
      const timer = setTimeout(() => setIsVisible(false), 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen, autoClose, autoCloseDelay]);

  const handleClose = () => {
    setIsAnimating(false);
    setTimeout(() => {
      onClose();
    }, 300);
  };

  if (!isVisible) return null;

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-12 h-12 text-green-500" />;
      case 'error':
        return <AlertCircle className="w-12 h-12 text-red-500" />;
      case 'warning':
        return <AlertTriangle className="w-12 h-12 text-yellow-500" />;
      default:
        return <Info className="w-12 h-12 text-blue-500" />;
    }
  };

  const getColors = () => {
    switch (type) {
      case 'success':
        return {
          bg: 'from-green-500/20 to-emerald-500/20',
          border: 'border-green-500/50',
          button: 'from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700'
        };
      case 'error':
        return {
          bg: 'from-red-500/20 to-rose-500/20',
          border: 'border-red-500/50',
          button: 'from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700'
        };
      case 'warning':
        return {
          bg: 'from-yellow-500/20 to-orange-500/20',
          border: 'border-yellow-500/50',
          button: 'from-yellow-500 to-orange-600 hover:from-yellow-600 hover:to-orange-700'
        };
      default:
        return {
          bg: 'from-blue-500/20 to-cyan-500/20',
          border: 'border-blue-500/50',
          button: 'from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700'
        };
    }
  };

  const colors = getColors();

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center p-4 transition-all duration-300 ${isAnimating ? 'opacity-100' : 'opacity-0'
        }`}
      onClick={handleClose}
    >
      {/* 背景遮罩 */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

      {/* 弹窗内容 */}
      <div
        className={`relative bg-gradient-to-br ${colors.bg} backdrop-blur-xl border-2 ${colors.border} rounded-2xl shadow-2xl max-w-md w-full transform transition-all duration-300 ${isAnimating ? 'scale-100 translate-y-0' : 'scale-95 translate-y-4'
          }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* 关闭按钮 */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 text-white/60 hover:text-white transition-colors z-10"
        >
          <X className="w-6 h-6" />
        </button>

        {/* 内容区域 */}
        <div className="p-6 md:p-8">
          {/* 标题 */}
          {title && (
            <h3 className="text-xl md:text-2xl font-black text-white mb-4 pr-8">
              {title}
            </h3>
          )}

          <div className="text-center">
            {/* 图标 (如果是传统的消息模式) */}
            {message && !children && (
              <div className="flex justify-center mb-4">
                {getIcon()}
              </div>
            )}

            {/* 消息内容 或 自定义子组件 */}
            {children ? (
              <div className="mt-2">
                {children}
              </div>
            ) : (
              message && (
                <p className="text-white/90 text-sm leading-relaxed mb-6 whitespace-pre-wrap text-left bg-black/20 p-4 rounded-xl border border-white/5">
                  {message}
                </p>
              )
            )}
          </div>

          {/* 底部确认按钮 (如果不是自定义内容，或者需要统一按钮) */}
          {!children && (
            <button
              onClick={handleClose}
              className={`w-full bg-gradient-to-r ${colors.button} text-white py-3 px-6 rounded-xl font-semibold transition-all transform hover:scale-105 shadow-lg mt-2`}
            >
              确定
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// Toast 通知组件（用于非阻塞提示）
export const Toast = ({ isOpen, message, type = 'info', onClose }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsVisible(true);
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(onClose, 300);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isOpen, onClose]);

  if (!isOpen && !isVisible) return null;

  const getToastColors = () => {
    switch (type) {
      case 'success':
        return 'from-green-500 to-emerald-600';
      case 'error':
        return 'from-red-500 to-rose-600';
      case 'warning':
        return 'from-yellow-500 to-orange-600';
      default:
        return 'from-blue-500 to-cyan-600';
    }
  };

  return (
    <div
      className={`fixed top-6 right-6 z-[100] transform transition-all duration-300 ${isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
        }`}
    >
      <div className={`bg-gradient-to-r ${getToastColors()} text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 min-w-[300px]`}>
        {type === 'success' && <CheckCircle className="w-5 h-5" />}
        {type === 'error' && <AlertCircle className="w-5 h-5" />}
        {type === 'warning' && <AlertTriangle className="w-5 h-5" />}
        {type === 'info' && <Info className="w-5 h-5" />}
        <span className="font-medium">{message}</span>
      </div>
    </div>
  );
};
