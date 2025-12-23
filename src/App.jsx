import React from 'react';
import { Modal } from './components/ui/common/Modal';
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
    adminActions
  } = useAuth();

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
