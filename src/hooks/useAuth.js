import { useState, useEffect, useRef, useCallback } from 'react';
import { useSocketEvent } from './useSocketEvent';
import { socketEventManager } from '../services/socketEventManager';
import { socket } from '../services/socket';
import { SOCKET_EVENTS, ROLES, ROLE_LABELS } from '../utils/constants';

export const useAuth = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [userColor, setUserColor] = useState('#FF6B6B');
  const [role, setRole] = useState(ROLES.USER);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [profanityList, setProfanityList] = useState([]);
  const [userList, setUserList] = useState([]);
  const [notification, setNotification] = useState(null);
  const [userRolesMap, setUserRolesMap] = useState({});
  const [isConnected, setIsConnected] = useState(socket.connected);

  const passwordRef = useRef('');

  // 监听连接状态
  useEffect(() => {
    const onConnect = () => setIsConnected(true);
    const onDisconnect = () => setIsConnected(false);

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);

    return () => {
        socket.off('connect', onConnect);
        socket.off('disconnect', onDisconnect);
    };
  }, []);

  // 辅助函数：保存认证信息
  const saveAuthData = useCallback((data, currentPassword) => {
    const authData = {
      username: data.username,
      email: data.email,
      password: currentPassword,
      userColor,
      role: data.role
    };
    localStorage.setItem('userAuth', JSON.stringify(authData));
  }, [userColor]);

  // 辅助函数：更新用户角色映射
  const updateRoleMap = useCallback((userUuid, newRole, metadata = {}) => {
    setUserRolesMap(prev => {
      const existing = prev[userUuid] || {};
      return {
        ...prev,
        [userUuid]: typeof existing === 'object'
          ? { ...existing, role: newRole, ...metadata }
          : { role: newRole, ...metadata }
      };
    });
  }, []);

  // 辅助函数：显示通知
  const showNotification = useCallback((title, message, type = 'info', onClose) => {
    setNotification({ title, message, type, onClose });
  }, []);

  // 认证事件处理器
  const authEventHandlers = {
    [SOCKET_EVENTS.LOGIN_SUCCESS]: (data) => {
      setIsLoggedIn(true);
      setRole(data.role || ROLES.USER);
      setUsername(data.username || '');
      setEmail(data.email || '');
      setErrorMessage('');

      saveAuthData(data, passwordRef.current);
      socketEventManager.emit('request_user_roles');
    },

    [SOCKET_EVENTS.LOGIN_ERROR]: (err) => {
      if (err.is_ban_error) {
        const banDetails = `原因: ${err.reason}\n执行官: ${err.banner}\n到期时间: ${err.expires ? new Date(err.expires).toLocaleString() : '永久封禁'}`;
        showNotification('账号已被封禁', banDetails, 'error');
      }

      setErrorMessage(err.message || '操作失败');

      if (err.message?.includes('账号或密码错误')) {
        localStorage.removeItem('userAuth');
      }
    },

    [SOCKET_EVENTS.ERROR]: (err) => {
      showNotification('通知', err.message || '发生未知错误', 'error');
    },

    [SOCKET_EVENTS.SUCCESS]: (data) => {
      showNotification('操作成功', data.message || '指令已成功执行', 'success');
    },

    [SOCKET_EVENTS.FORCE_DISCONNECT]: (data) => {
      let finalMessage = data.message || '您的连接已断开';

      if (data.reason) {
        finalMessage = `原因: ${data.reason}\n执行官: ${data.banner || '系统'}\n到期时间: ${data.expires ? new Date(data.expires).toLocaleString() : '永久封禁'}`;
      }

      showNotification('强制退出', finalMessage, 'error', () => {
        setIsLoggedIn(false);
        localStorage.removeItem('userAuth');
        setUserRolesMap({});
      });
    },

    [SOCKET_EVENTS.ROLE_UPDATED]: (data) => {
      console.log('🔔 收到自己的权限更新:', data);

      setRole(data.role);

      const saved = localStorage.getItem('userAuth');
      if (saved) {
        const authData = JSON.parse(saved);
        authData.role = data.role;
        localStorage.setItem('userAuth', JSON.stringify(authData));
      }

      if (data.userUuid) {
        updateRoleMap(data.userUuid, data.role);
      }

      showNotification(
        '身份变更',
        `您的权限已更新为: ${ROLE_LABELS[data.role] || data.role.toUpperCase()}`,
        data.role === ROLES.USER ? 'warning' : 'success'
      );
    },

    [SOCKET_EVENTS.USER_ROLE_CHANGED]: (data) => {
      console.log('🌐 收到权限变更广播:', data);

      const { userUuid, newRole } = data;

      if (!userUuid) {
        console.warn('⚠️ 权限变更事件缺少 userUuid');
        return;
      }

      updateRoleMap(userUuid, newRole);

      setUserList(prev => prev.map(user =>
        user.uuid === userUuid ? { ...user, role: newRole } : user
      ));

      console.log(`✅ 用户权限已更新: ${data.username} -> ${newRole}`);
    },

    [SOCKET_EVENTS.USER_ROLES_LIST]: (data) => {
      console.log('📋 收到完整权限列表:', data);

      if (data.roles && typeof data.roles === 'object') {
        setUserRolesMap(data.roles);
      }
    },

    [SOCKET_EVENTS.ADMIN_USER_LIST]: (list) => {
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
        return { ...prev, ...newRolesMap };
      });
    },

    [SOCKET_EVENTS.ADMIN_PROFANITY_LIST]: (list) => {
      setProfanityList(list);
    },

    [SOCKET_EVENTS.USER_ONLINE]: (data) => {
      console.log('👤 用户上线:', data);

      if (data.userUuid && data.role) {
        updateRoleMap(data.userUuid, data.role, { username: data.username });
      }
    }
  };

  // 注册事件监听（依赖userColor因为saveAuthData依赖它）
  useSocketEvent(authEventHandlers, [userColor, saveAuthData, showNotification, updateRoleMap], 'auth');

  // 初始化：从本地存储恢复登录状态
  useEffect(() => {
    const savedAuth = localStorage.getItem('userAuth');
    if (!savedAuth) return;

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
        socketEventManager.emit(SOCKET_EVENTS.LOGIN, { identifier, password: data.password });
      }
    } catch (e) {
      localStorage.removeItem('userAuth');
    }
  }, []);

  // 同步password到ref
  useEffect(() => {
    passwordRef.current = password;
  }, [password]);

  // 登录
  const handleLogin = useCallback((identifier, pass) => {
    setPassword(pass);
    passwordRef.current = pass;
    socketEventManager.emit(SOCKET_EVENTS.LOGIN, { identifier, password: pass });
  }, []);

  // 注册
  const handleRegister = useCallback((name, mail, pass) => {
    setPassword(pass);
    passwordRef.current = pass;
    socketEventManager.emit(SOCKET_EVENTS.REGISTER, { username: name, email: mail, password: pass });
  }, []);

  // 登出
  const handleLogout = useCallback(() => {
    setIsLoggedIn(false);
    setRole(ROLES.USER);
    setUsername('');
    setPassword('');
    passwordRef.current = '';
    setUserRolesMap({});
    localStorage.removeItem('userAuth');

    // 重新连接socket
    socketEventManager.emit('disconnect');
    setTimeout(() => socketEventManager.emit('connect'), 100);
  }, []);

  // 管理员操作
  const adminActions = {
    addProfanity: (word) => socketEventManager.emit('admin_manage_profanity', { action: 'add', word }),
    removeProfanity: (word) => socketEventManager.emit('admin_manage_profanity', { action: 'remove', word }),
    banUser: (targetUuid, reason, durationHours) => socketEventManager.emit('admin_ban_user', { targetUuid, reason, durationHours }),
    unbanUser: (targetUuid) => socketEventManager.emit('admin_unban_user', { targetUuid }),
    assignRole: (targetUuid, newRole) => {
      console.log('🎯 发送权限变更请求:', { targetUuid, newRole });
      socketEventManager.emit('admin_assign_role', { targetUuid, role: newRole });
    },
    updateGameConfig: (config) => socketEventManager.emit('admin_update_game_config', config),
    muteUser: (targetUuid, durationMins) => socketEventManager.emit('admin_mute_user', { targetUuid, durationMins }),
    unmuteUser: (targetUuid) => socketEventManager.emit('admin_unmute_user', { targetUuid }),
    refreshUserRoles: () => socketEventManager.emit('request_user_roles'),
    // 新增：更新服务器设置
    updateSetting: (key, value) => {
      console.log('⚙️ 更新服务器设置:', { key, value });
      socketEventManager.emit('admin_update_setting', { key, value });
    }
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
    setErrorMessage,
    isConnected
  };
};
