import React, { useState, useEffect, useRef } from 'react';
import { Modal } from './components/ui/common/Modal';
import ConnectionLostScreen from './components/ui/common/ConnectionLostScreen';
import ConnectionRestoredScreen from './components/ui/common/ConnectionRestoredScreen';
import { AppShell } from './components/app/AppShell';
import { AuthPage } from './components/app/AuthPage';
import { SecurityGuard } from './components/ui/common/SecurityGuard';
import MusicPlayer from './components/features/music-player/MusicPlayer';
import { useAuth } from './contexts/AuthContext';
import { useSound } from './hooks/useSound';
import { logger } from './utils/logger';
import { API_CONFIG } from './api.config.js';
import './styles/animations.css';

const App = () => {
  const {
    username, setUsername,
    password, setPassword,
    email, setEmail,
    userColor, setUserColor,
    role,
    isLoggedIn,
    errorMessage,
    setErrorMessage,
    profanityList,
    userList,
    notification,
    setNotification,
    userRolesMap,
    handleLogin,
    handleRegister,
    handleLogout,
    adminActions,
    isConnected,
    isAuthenticating,
    isFreshLogin,
    setIsFreshLogin,
    photoMemoriesDuration
  } = useAuth();

  const { playConfetti, playChime, playAlert, playSuccess, playError, playNotification } = useSound();

  const [showRestored, setShowRestored] = useState(false);
  const hasHadConnection = useRef(false);
  const wasDropped = useRef(false);
  const disconnectTimer = useRef(null);
  const reconnectTimer = useRef(null);
  const lastDisconnectTime = useRef(0);

  // Confetti triggering logic
  useEffect(() => {
    if (isLoggedIn && isFreshLogin) {
      // Create a small delay to ensure modal animation has started
      const timer = setTimeout(() => {
        playConfetti(); // 播放纸屑音效
        fireConfettiCannon();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isLoggedIn, isFreshLogin, playConfetti]);

  const fireConfettiCannon = async () => {
    try {
      // Dynamic import to avoid build errors if not installed yet
      const { default: confetti } = await import('canvas-confetti');

      const count = 200;
      const defaults = {
        origin: { y: 0.9 },
        spread: 70,
        ticks: 300,
        zIndex: 99999,
        colors: ['#FF0000', '#FFD700', '#FFFFFF', '#0000FF']
      };

      // Left Cannon
      confetti({
        ...defaults,
        particleCount: count,
        angle: 60,
        origin: { x: 0, y: 1 }
      });

      // Right Cannon
      confetti({
        ...defaults,
        particleCount: count,
        angle: 120,
        origin: { x: 1, y: 1 }
      });
    } catch (err) {
      logger.info('🎊 Confetti animation suggests: run "npm install canvas-confetti" for the full effect!');
    }
  };

  // 监听通知并播放对应音效
  useEffect(() => {
    if (notification) {
      if (notification.type === 'success') playSuccess();
      else if (notification.type === 'error') playError();
      else playNotification();
    }
  }, [notification, playSuccess, playError, playNotification]);

  // 监听连接恢复 - 带防抖逻辑，避免频繁通知
  useEffect(() => {
    // 清除之前的定时器
    if (disconnectTimer.current) {
      clearTimeout(disconnectTimer.current);
      disconnectTimer.current = null;
    }
    if (reconnectTimer.current) {
      clearTimeout(reconnectTimer.current);
      reconnectTimer.current = null;
    }

    if (isConnected) {
      // 连接恢复
      if (wasDropped.current && hasHadConnection.current) {
        const now = Date.now();
        const disconnectDuration = now - lastDisconnectTime.current;

        // 只有在断开超过3秒后才显示恢复通知，避免短暂波动造成的通知轰炸
        if (disconnectDuration > 3000) {
          reconnectTimer.current = setTimeout(() => {
            setShowRestored(true);
            playChime();
            const timer = setTimeout(() => setShowRestored(false), 3000);
            return () => clearTimeout(timer);
          }, 500); // 延迟500ms确保连接稳定
        }
        wasDropped.current = false;
      }
      hasHadConnection.current = true;
      wasDropped.current = false;
    } else {
      // 连接断开
      if (hasHadConnection.current && !wasDropped.current) {
        lastDisconnectTime.current = Date.now();

        // 延迟2秒后才播放断开音效和标记，避免瞬间重连导致的误报
        disconnectTimer.current = setTimeout(() => {
          if (!isConnected) { // 再次确认仍然断开
            playAlert();
            wasDropped.current = true;
          }
        }, 2000);
      }
    }

    return () => {
      if (disconnectTimer.current) clearTimeout(disconnectTimer.current);
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
    };
  }, [isConnected, playChime, playAlert]);

  return (
    <>
      {isLoggedIn && <MusicPlayer />}
      <SecurityGuard userRole={role} />
      {/* Global Notifications */}
      {notification && (
        <Modal
          isOpen={!!notification}
          onClose={() => {
            if (notification.onClose) notification.onClose();
            setNotification(null);
          }}
          title={notification.title}
          message={notification.message}
          type={notification.type}
        />
      )}

      {/* 准备好加入了吗？仪式感弹窗 (仅手动登录后显示) */}
      <Modal
        isOpen={isLoggedIn && isFreshLogin}
        onClose={() => setIsFreshLogin(false)}
        title="✨ 最后的仪式"
        type="success"
      >
        <div className="text-center py-4">
          <div className="text-6xl mb-6 animate-bounce">🎊</div>
          <h2 className="text-2xl font-black mb-4 bg-gradient-to-r from-red-400 to-yellow-400 bg-clip-text text-transparent">
            身份校验已通过！
          </h2>
          <p className="text-white/80 text-lg font-medium mb-4 leading-relaxed">
            准备好加入我们，开启一场属于未来的
            <span className="text-white font-bold block mt-1">云端跨年狂欢了吗？</span>
          </p>

          {API_CONFIG.VERSION.isBeta && (
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 mb-8 text-left">
              <p className="text-amber-200/80 text-xs leading-relaxed flex items-start gap-2">
                <span className="mt-0.5">⚠️</span>
                <span><strong>内测版重要提示：</strong>当前版本正处于压力测试阶段，可能会出现音效中断或连接波动等不稳定情况。感谢您的包容与支持！</span>
              </p>
            </div>
          )}
          <button
            onClick={() => {
              playConfetti({ volume: 0.8 }); // 再次播放
              fireConfettiCannon(); // One more burst on click
              setTimeout(() => setIsFreshLogin(false), 500);
            }}
            className="w-full h-16 bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white rounded-2xl font-black text-xl shadow-[0_15px_30px_rgba(239,68,68,0.3)] hover:shadow-[0_15px_40px_rgba(239,68,68,0.5)] transform hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 animate-pulse"
          >
            我准备好了！🚀
          </button>
        </div>
      </Modal>

      {/* 失去连接全屏提示 */}
      {!isConnected && <ConnectionLostScreen />}

      {/* 连接恢复全屏提示 */}
      {showRestored && isConnected && <ConnectionRestoredScreen />}

      {/* Route based on login state and confirmation */}
      {!isLoggedIn ? (
        <AuthPage
          username={username}
          setUsername={setUsername}
          password={password}
          setPassword={setPassword}
          email={email}
          setEmail={setEmail}
          userColor={userColor}
          setUserColor={setUserColor}
          handleLogin={handleLogin}
          handleRegister={handleRegister}
          errorMessage={errorMessage}
          setErrorMessage={setErrorMessage}
          isAuthenticating={isAuthenticating}
        />
      ) : (
        <AppShell
          username={username}
          role={role}
          userColor={userColor}
          profanityList={profanityList}
          userList={userList}
          adminActions={adminActions}
          userRolesMap={userRolesMap}
          setNotification={setNotification}
          handleLogout={handleLogout}
          photoMemoriesDuration={photoMemoriesDuration}
        />
      )}
    </>
  );
};

export default App;
