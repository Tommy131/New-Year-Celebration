import React, { useState, useEffect, useRef } from 'react';
import { Modal } from './components/ui/common/Modal';
import ConnectionLostScreen from './components/ui/common/ConnectionLostScreen';
import ConnectionRestoredScreen from './components/ui/common/ConnectionRestoredScreen';
import { AppShell } from './components/app/AppShell';
import { AuthPage } from './components/app/AuthPage';
import { useAuth } from './hooks/useAuth';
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
    isConnected
  } = useAuth();

  const [showRestored, setShowRestored] = useState(false);
  const hasHadConnection = useRef(false);
  const wasDropped = useRef(false);

  // 监听连接恢复 (优化：只有在连接丢失后重新找回才显示，排掉首次加载)
  useEffect(() => {
    if (isConnected) {
      // 如果之前是掉线状态，且系统曾经建立过稳定连接，则触发恢复动画
      if (wasDropped.current && hasHadConnection.current) {
        setShowRestored(true);
        const timer = setTimeout(() => setShowRestored(false), 3000);
        wasDropped.current = false;
        return () => clearTimeout(timer);
      }

      // 记录已连上且处于非掉线状态
      hasHadConnection.current = true;
      wasDropped.current = false;
    } else {
      // 只有在曾经有过稳定连接的情况下，断开才记为“掉线”
      if (hasHadConnection.current) {
        wasDropped.current = true;
      }
    }
  }, [isConnected]);

  return (
    <>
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

      {/* 失去连接全屏提示 */}
      {!isConnected && <ConnectionLostScreen />}

      {/* 连接恢复全屏提示 */}
      {showRestored && isConnected && <ConnectionRestoredScreen />}

      {/* Route based on login state */}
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
        />
      )}
    </>
  );
};

export default App;
