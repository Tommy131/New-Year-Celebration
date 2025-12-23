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
  const prevConnectedRef = useRef(true); // 假设初始是连接的，避免首次加载闪烁

  // 监听连接恢复
  useEffect(() => {
    // 只有当之前是断开状态(false)，现在是连接状态(true)时，才显示恢复动画
    if (!prevConnectedRef.current && isConnected) {
      setShowRestored(true);
      const timer = setTimeout(() => setShowRestored(false), 3000);
      return () => clearTimeout(timer);
    }
    prevConnectedRef.current = isConnected;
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
