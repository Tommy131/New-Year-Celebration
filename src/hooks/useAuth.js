import { useState, useEffect, useRef } from 'react';
import { socket } from '../services/socket';

export const useAuth = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState(''); // This state should be kept in sync
  const [email, setEmail] = useState('');
  const [userColor, setUserColor] = useState('#FF6B6B');
  const [role, setRole] = useState('user');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [profanityList, setProfanityList] = useState([]);
  const [userList, setUserList] = useState([]);
  const [notification, setNotification] = useState(null);

  // Use a ref to store the latest password to avoid empty password in localStorage updates
  const passwordRef = useRef('');

  useEffect(() => {
    const savedAuth = localStorage.getItem('userAuth');
    if (savedAuth) {
      try {
        const data = JSON.parse(savedAuth);
        if (data.username) setUsername(data.username);
        if (data.email) setEmail(data.email);
        if (data.userColor) setUserColor(data.userColor);
        if (data.role) setRole(data.role);
        if (data.password) {
            setPassword(data.password);
            passwordRef.current = data.password;
        }

        if ((data.username || data.email) && data.password) {
          const identifier = data.username || data.email;
          socket.emit('login', { identifier, password: data.password });
        }
      } catch (e) {
        localStorage.removeItem('userAuth');
      }
    }
  }, []);

  useEffect(() => {
    passwordRef.current = password;
  }, [password]);

  useEffect(() => {
    const onLoginSuccess = (data) => {
      setIsLoggedIn(true);
      setRole(data.role || 'user');
      setUsername(data.username || '');
      setEmail(data.email || '');
      setErrorMessage('');

      // Critical: Retrieve the password used for this login (from ref if state hasn't updated)
      const currentPassword = passwordRef.current;

      const authData = {
        username: data.username,
        email: data.email,
        password: currentPassword,
        userColor,
        role: data.role
      };
      localStorage.setItem('userAuth', JSON.stringify(authData));
    };

    const onLoginError = (err) => {
      setErrorMessage(err.message || '操作失败');
      // If auto-login fails, clear storage
      if (err.message && err.message.includes('账号或密码错误')) {
          localStorage.removeItem('userAuth');
      }
    };

    const onError = (err) => {
        setNotification({
            title: '通知',
            message: err.message || '发生未知错误',
            type: 'error'
        });
    };

    const onForceDisconnect = (data) => {
      setIsLoggedIn(false);
      localStorage.removeItem('userAuth');
      setNotification({
          title: '强制退出',
          message: data.message || '您的账号已在别处登录或已被封禁',
          type: 'error'
      });
    };

    const onRoleUpdated = (data) => {
        // Real-time role state update
        setRole(data.role);

        // Update persistent storage
        const saved = localStorage.getItem('userAuth');
        if (saved) {
            const authData = JSON.parse(saved);
            authData.role = data.role;
            localStorage.setItem('userAuth', JSON.stringify(authData));
        }

        setNotification({
            title: '身份变更',
            message: `您的权限已更新为: ${data.role.toUpperCase()}`,
            type: 'info'
        });
    };

    const onAdminProfanity = (list) => setProfanityList(list);
    const onAdminUsers = (list) => setUserList(list);

    socket.on('login_success', onLoginSuccess);
    socket.on('login_error', onLoginError);
    socket.on('error', onError);
    socket.on('force_disconnect', onForceDisconnect);
    socket.on('role_updated', onRoleUpdated);
    socket.on('admin_profanity_list', onAdminProfanity);
    socket.on('admin_user_list', onAdminUsers);

    return () => {
      socket.off('login_success', onLoginSuccess);
      socket.off('login_error', onLoginError);
      socket.off('error', onError);
      socket.off('force_disconnect', onForceDisconnect);
      socket.off('role_updated', onRoleUpdated);
      socket.off('admin_profanity_list', onAdminProfanity);
      socket.off('admin_user_list', onAdminUsers);
    };
  }, [userColor]); // Reduced dependencies to avoid redundant listener re-registration, using passwordRef instead

  const handleLogin = (identifier, pass) => {
      setPassword(pass);
      passwordRef.current = pass;
      socket.emit('login', { identifier, password: pass });
  };

  const handleRegister = (name, mail, pass) => {
      setPassword(pass);
      passwordRef.current = pass;
      socket.emit('register', { username: name, email: mail, password: pass });
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setRole('user');
    setUsername('');
    setPassword('');
    passwordRef.current = '';
    localStorage.removeItem('userAuth');
    socket.disconnect();
    socket.connect();
  };

  const adminActions = {
      addProfanity: (word) => socket.emit('admin_manage_profanity', { action: 'add', word }),
      removeProfanity: (word) => socket.emit('admin_manage_profanity', { action: 'remove', word }),
      banUser: (targetUuid, reason, durationHours) => socket.emit('admin_ban_user', { targetUuid, reason, durationHours }),
      unbanUser: (targetUuid) => socket.emit('admin_unban_user', { targetUuid }),
      assignRole: (targetUuid, role) => socket.emit('admin_assign_role', { targetUuid, role })
  };

  return {
    username, setUsername,
    password, setPassword,
    email, setEmail,
    userColor, setUserColor,
    role,
    isLoggedIn,
    errorMessage,
    profanityList,
    userList,
    notification,
    setNotification,
    handleLogin,
    handleRegister,
    handleLogout,
    adminActions,
    setErrorMessage
  };
};
