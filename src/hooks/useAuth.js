import { useState, useEffect, useRef } from 'react';
import { socket } from '../services/socket';

export const useAuth = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [userColor, setUserColor] = useState('#FF6B6B');
  const [role, setRole] = useState('user');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [profanityList, setProfanityList] = useState([]);
  const [userList, setUserList] = useState([]);
  const [notification, setNotification] = useState(null);
  const [userRolesMap, setUserRolesMap] = useState({});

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

      const currentPassword = passwordRef.current;

      const authData = {
        username: data.username,
        email: data.email,
        password: currentPassword,
        userColor,
        role: data.role
      };
      localStorage.setItem('userAuth', JSON.stringify(authData));

      // 登录成功后请求所有用户的权限映射
      socket.emit('request_user_roles');
    };

    const onLoginError = (err) => {
      if (err.is_ban_error) {
        const banDetails = `原因: ${err.reason}\n执行官: ${err.banner}\n到期时间: ${err.expires ? new Date(err.expires).toLocaleString() : '永久封禁'}`;
        setNotification({
          title: '账号已被封禁',
          message: banDetails,
          type: 'error'
        });
      }
      setErrorMessage(err.message || '操作失败');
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
      // Don't set isLoggedIn(false) immediately so the user can see the Modal in the current view
      let finalMessage = data.message || '您的连接已断开';
      if (data.reason) {
        finalMessage = `原因: ${data.reason}\n执行官: ${data.banner || '系统'}\n到期时间: ${data.expires ? new Date(data.expires).toLocaleString() : '永久封禁'}`;
      }

      setNotification({
        title: '强制退出',
        message: finalMessage,
        type: 'error',
        onClose: () => {
          setIsLoggedIn(false);
          localStorage.removeItem('userAuth');
          setUserRolesMap({});
        }
      });
    };

    // 当前用户权限更新
    const onRoleUpdated = (data) => {
      console.log('🔔 收到自己的权限更新:', data);

      setRole(data.role);

      const saved = localStorage.getItem('userAuth');
      if (saved) {
        const authData = JSON.parse(saved);
        authData.role = data.role;
        localStorage.setItem('userAuth', JSON.stringify(authData));
      }

      if (data.userUuid) {
        setUserRolesMap(prev => {
          const existing = prev[data.userUuid] || {};
          console.log('📊 更新自己的权限映射:', data.userUuid, data.role);
          return {
            ...prev,
            [data.userUuid]: typeof existing === 'object' ? { ...existing, role: data.role } : { role: data.role }
          };
        });
      }

      const roleNames = {
        'root': 'ROOT管理员',
        'admin': '管理员',
        'user': '普通用户'
      };

      setNotification({
        title: '身份变更',
        message: `您的权限已更新为: ${roleNames[data.role] || data.role.toUpperCase()}`,
        type: data.role === 'user' ? 'warning' : 'success'
      });
    };

    // 🔥 关键：接收其他用户的权限变更广播（所有用户都会收到）
    const onUserRoleChanged = (data) => {
      console.log('🌐 收到权限变更广播:', data);

      const { userUuid, username: changedUsername, oldRole, newRole, changedBy } = data;

      if (!userUuid) {
        console.warn('⚠️ 权限变更事件缺少 userUuid');
        return;
      }

      // 立即更新权限映射 - 智能合并，保留其他元数据
      setUserRolesMap(prev => {
        const existing = prev[userUuid] || {};
        const updated = {
          ...prev,
          [userUuid]: typeof existing === 'object' ? { ...existing, role: newRole } : { role: newRole }
        };
        console.log('📊 全局权限映射已更新:', updated);
        return updated;
      });

      // 更新用户列表中的对应用户
      setUserList(prev => prev.map(user =>
        user.uuid === userUuid
          ? { ...user, role: newRole }
          : user
      ));

      const roleNames = {
        'root': 'ROOT',
        'admin': '管理员',
        'user': '普通用户'
      };

      console.log(`✅ 用户 ${changedUsername} 的权限从 ${oldRole} 变更为 ${newRole}`);
    };

    // 接收所有用户的权限映射（初始化）
    const onUserRolesList = (data) => {
      console.log('📋 收到完整权限列表:', data);

      const { roles } = data;
      if (roles && typeof roles === 'object') {
        setUserRolesMap(roles);
        console.log('📊 权限映射已初始化:', roles);
      }
    };

    // 更新用户列表时同步权限映射
    const onAdminUsers = (list) => {
      console.log('👥 收到用户列表更新:', list);

      setUserList(list);

      setUserRolesMap(prev => {
        const newRolesMap = {};
        list.forEach(user => {
          if (user.uuid) {
            newRolesMap[user.uuid] = {
              role: user.role,
              is_muted: !!user.is_muted,
              is_banned: !!user.is_banned,
              username: user.username
            };
          }
        });
        const updated = { ...prev, ...newRolesMap };
        console.log('📊 从用户列表更新权限映射:', updated);
        return updated;
      });
    };

    const onAdminProfanity = (list) => setProfanityList(list);

    // 用户上线时更新其权限
    const onUserOnline = (data) => {
      console.log('👤 用户上线:', data);

      if (data.userUuid && data.role) {
        setUserRolesMap(prev => {
          const existing = prev[data.userUuid] || {};
          return {
            ...prev,
            [data.userUuid]: typeof existing === 'object' ? { ...existing, role: data.role, username: data.username } : { role: data.role, username: data.username }
          };
        });
      }
    };

    const onSuccess = (data) => {
      setNotification({
        title: '操作成功',
        message: data.message || '指令已成功执行',
        type: 'success'
      });
    };

    // 添加连接/断开连接的处理器
    const handleConnect = () => {
      console.log('🔌 Socket 已连接:', socket.id);
    };

    const handleDisconnect = () => {
      console.log('🔌 Socket 已断开');
    };

    // 监听所有事件
    socket.on('login_success', onLoginSuccess);
    socket.on('login_error', onLoginError);
    socket.on('error', onError);
    socket.on('success', onSuccess);
    socket.on('force_disconnect', onForceDisconnect);
    socket.on('role_updated', onRoleUpdated);
    socket.on('user_role_changed', onUserRoleChanged); // 🔥 关键事件
    socket.on('user_roles_list', onUserRolesList);
    socket.on('admin_profanity_list', onAdminProfanity);
    socket.on('admin_user_list', onAdminUsers);
    socket.on('user_online', onUserOnline);

    // 添加连接监听用于调试
    socket.on('connect', () => {
      console.log('🔌 Socket 已连接:', socket.id);
    });

    socket.on('disconnect', () => {
      console.log('🔌 Socket 已断开');
    });

    return () => {
      socket.off('login_success', onLoginSuccess);
      socket.off('login_error', onLoginError);
      socket.off('error', onError);
      socket.off('success', onSuccess);
      socket.off('force_disconnect', onForceDisconnect);
      socket.off('role_updated', onRoleUpdated);
      socket.off('user_role_changed', onUserRoleChanged);
      socket.off('user_roles_list', onUserRolesList);
      socket.off('admin_profanity_list', onAdminProfanity);
      socket.off('admin_user_list', onAdminUsers);
      socket.off('user_online', onUserOnline);
      socket.off('connect');
      socket.off('disconnect');
    };
  }, [userColor]);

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
    setUserRolesMap({});
    localStorage.removeItem('userAuth');
    socket.disconnect();
    socket.connect();
  };

  const adminActions = {
    addProfanity: (word) => socket.emit('admin_manage_profanity', { action: 'add', word }),
    removeProfanity: (word) => socket.emit('admin_manage_profanity', { action: 'remove', word }),
    banUser: (targetUuid, reason, durationHours) => socket.emit('admin_ban_user', { targetUuid, reason, durationHours }),
    unbanUser: (targetUuid) => socket.emit('admin_unban_user', { targetUuid }),
    assignRole: (targetUuid, newRole) => {
      console.log('🎯 发送权限变更请求:', { targetUuid, newRole });
      socket.emit('admin_assign_role', { targetUuid, role: newRole });
    },
    updateGameConfig: (config) => socket.emit('admin_update_game_config', config),
    muteUser: (targetUuid, durationMins) => socket.emit('admin_mute_user', { targetUuid, durationMins }),
    unmuteUser: (targetUuid) => socket.emit('admin_unmute_user', { targetUuid }),
    refreshUserRoles: () => socket.emit('request_user_roles')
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
    userRolesMap,
    handleLogin,
    handleRegister,
    handleLogout,
    adminActions,
    setErrorMessage
  };
};
