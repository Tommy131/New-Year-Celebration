import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useSocketEvent } from './useSocketEvent';
import { socketEventManager } from '../services/socketEventManager';
import { socket, manualConnect, manualDisconnect } from '../services/socket';
import { SOCKET_EVENTS, ROLES, ROLE_LABELS } from '../utils/constants';
import { logger } from '../utils/logger';
import { generateFingerprint } from '../utils/fingerprint';

export const useAuth = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [userColor, setUserColor] = useState('#FF6B6B');
  const [role, setRole] = useState(ROLES.USER);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userUuid, setUserUuid] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [profanityList, setProfanityList] = useState([]);
  const [userList, setUserList] = useState([]);
  const [notification, setNotification] = useState(null);
  const [userRolesMap, setUserRolesMap] = useState({});
  const [isConnected, setIsConnected] = useState(socket.connected);

  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [isFreshLogin, setIsFreshLogin] = useState(false); // Track if this is a manual login/reg
  const [photoMemoriesDuration, setPhotoMemoriesDuration] = useState(10); // 分钟
  const passwordRef = useRef('');
  const hasAttemptedTokenLogin = useRef(false);
  const wasManualRef = useRef(false);

  // 初始化检查
  useEffect(() => {
    const savedAuth = localStorage.getItem('userAuth');
    if (savedAuth) {
      const data = JSON.parse(savedAuth);
      if (data.token) {
        setIsAuthenticating(true);
      }
    }
  }, []);

  // 监听连接状态
  useEffect(() => {
    let reconnectAttempted = false; // 防止同一次重连多次触发

    const onConnect = () => {
      setIsConnected(true);

      // 🚀 修复移动端重连后"断片"问题：
      // 如果断开重连了，且当前 UI 处于登录状态，后端可能因为 Socket ID 映射丢失而不处理该用户的消息。
      // 我们需要静默使用 Token 重新"宣誓"主权。
      const savedAuth = localStorage.getItem('userAuth');
      if (savedAuth && !reconnectAttempted) {
        try {
          const data = JSON.parse(savedAuth);
          if (data.token && isLoggedIn) {
            reconnectAttempted = true;
            logger.log('🔄 检测到断线重连，正在静默恢复会话身份...');
            const fingerprint = generateFingerprint();

            // 静默恢复，不触发 isFreshLogin
            wasManualRef.current = false;
            socketEventManager.emit(SOCKET_EVENTS.LOGIN_WITH_TOKEN, { token: data.token, fingerprint });
          }
        } catch (e) {
          logger.error('会话自动同步失败:', e);
        }
      }
    };

    const onDisconnect = (reason) => {
      setIsConnected(false);
      reconnectAttempted = false; // 重置标记

      // 只记录日志，不显示通知（通知由 App.jsx 的防抖逻辑处理）
      logger.log('🔌 连接断开:', reason);
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);

    return () => {
        socket.off('connect', onConnect);
        socket.off('disconnect', onDisconnect);
    };
  }, [isLoggedIn]); // 依赖 isLoggedIn 以确保 re-sync 逻辑能拿到最新状态

  // 辅助函数：保存认证信息
  const saveAuthData = useCallback((data) => {
    const authData = {
      uuid: data.uuid,
      username: data.username,
      email: data.email,
      token: data.token, // Store JWT token instead of password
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
  const authEventHandlers = useMemo(() => ({
    [SOCKET_EVENTS.LOGIN_SUCCESS]: (data) => {
      setIsLoggedIn(true);
      setIsAuthenticating(false);

      // Only mark as "Fresh" if it was a manual action
      if (wasManualRef.current) {
        setIsFreshLogin(true);
      }

      setRole(data.role || ROLES.USER);
      setUserUuid(data.uuid || '');
      setUsername(data.username || '');
      setEmail(data.email || '');
      setErrorMessage('');

      saveAuthData(data);
      socketEventManager.emit('request_user_roles');
    },

    [SOCKET_EVENTS.LOGIN_ERROR]: (err) => {
      setIsAuthenticating(false);
      if (err.is_ban_error) {
        const banDetails = `原因: ${err.reason}\n执行官: ${err.banner}\n到期时间: ${err.expires ? new Date(err.expires).toLocaleString() : '永久封禁'}`;
        showNotification('账号已被封禁', banDetails, 'error');
      }

      setErrorMessage(err.message || '操作失败');

      if (err.code === 'INVALID_CREDENTIALS') {
        localStorage.removeItem('userAuth');
      }
    },

    [SOCKET_EVENTS.TOKEN_EXPIRED]: () => {
      logger.warn('🔑 Token 已过期或无效');
      setIsAuthenticating(false);
      localStorage.removeItem('userAuth');
      setIsLoggedIn(false);
      setRole(ROLES.USER);
    },

    [SOCKET_EVENTS.ERROR]: (err) => {
      // 忽略权限相关的错误，这些通常是后台检查产生的
      // 只有在用户实际尝试执行操作时才会收到相关的具体错误
      if (err.code === 'PERMISSION_DENIED' || err.code === 'INSUFFICIENT_PRIVILEGES') {
        // logger.warn('权限检查:', err.message);
        return;
      }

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

      // 立即清除登录数据，防止刷新后自动重新登录
      setIsLoggedIn(false);
      localStorage.removeItem('userAuth');
      setUserRolesMap({});

      // 显示通知
      showNotification('强制退出', finalMessage, 'error');
    },

    [SOCKET_EVENTS.ROLE_UPDATED]: (data) => {
      logger.log('🔔 收到自己的权限更新:', data);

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
      logger.log('🌐 收到权限变更广播:', data);
      const { userUuid, newRole } = data;
      if (!userUuid) return;
      updateRoleMap(userUuid, newRole);
      setUserList(prev => prev.map(user =>
        user.uuid === userUuid ? { ...user, role: newRole } : user
      ));
    },

    [SOCKET_EVENTS.USER_ROLES_LIST]: (data) => {
      if (data.roles && typeof data.roles === 'object') {
        setUserRolesMap(data.roles);
      }
    },

    [SOCKET_EVENTS.ADMIN_USER_LIST]: (list) => {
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
      if (data.userUuid && data.role) {
        updateRoleMap(data.userUuid, data.role, { username: data.username });
      }
    },

    ['settings_updated']: (settings) => {
      logger.log('⚙️ 收到服务器设置更新:', settings);
      if (settings.photoMemoriesDuration) {
        setPhotoMemoriesDuration(parseInt(settings.photoMemoriesDuration, 10));
      }
    }
  }), [saveAuthData, showNotification, updateRoleMap]);

  // 注册事件监听（依赖userColor因为saveAuthData依赖它）
  useSocketEvent(authEventHandlers, [authEventHandlers], 'auth');

  // 初始化：从本地存储恢复登录状态
  useEffect(() => {
    const savedAuth = localStorage.getItem('userAuth');
    if (!savedAuth || hasAttemptedTokenLogin.current) return;

    try {
      const data = JSON.parse(savedAuth);

      if (data.username) setUsername(data.username);
      if (data.email) setEmail(data.email);
      if (data.userColor) setUserColor(data.userColor);
      if (data.role) setRole(data.role);
      if (data.uuid) setUserUuid(data.uuid);


      if (data.token) {
        // Attempt login via token - guard against double-firing
        hasAttemptedTokenLogin.current = true;
        wasManualRef.current = false; // Token login is NOT manual
        const fingerprint = generateFingerprint();
        socketEventManager.emit(SOCKET_EVENTS.LOGIN_WITH_TOKEN, { token: data.token, fingerprint });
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
    wasManualRef.current = true; // Manual action
    const fingerprint = generateFingerprint();
    socketEventManager.emit(SOCKET_EVENTS.LOGIN, { identifier, password: pass, fingerprint });
  }, []);

  // 注册
  const handleRegister = useCallback((name, mail, pass) => {
    setPassword(pass);
    passwordRef.current = pass;
    wasManualRef.current = true; // Manual action
    const fingerprint = generateFingerprint();
    socketEventManager.emit(SOCKET_EVENTS.REGISTER, { username: name, email: mail, password: pass, fingerprint });
  }, []);

  // 登出
  const handleLogout = useCallback(() => {
    // 通知后端清除会话感应
    socketEventManager.emit('logout');

    setIsLoggedIn(false);
    setRole(ROLES.USER);
    setUsername('');
    setUserUuid('');
    setPassword('');
    passwordRef.current = '';
    hasAttemptedTokenLogin.current = false;
    setUserRolesMap({});
    localStorage.removeItem('userAuth');
  }, []);

  // 管理员操作
  const adminActions = {
    addProfanity: (word) => socketEventManager.emit('admin_manage_profanity', { action: 'add', word }),
    removeProfanity: (word) => socketEventManager.emit('admin_manage_profanity', { action: 'remove', word }),
    banUser: (targetUuid, reason, durationHours) => socketEventManager.emit('admin_ban_user', { targetUuid, reason, durationHours }),
    unbanUser: (targetUuid) => socketEventManager.emit('admin_unban_user', { targetUuid }),
    assignRole: (targetUuid, newRole) => {
      logger.log('🎯 发送权限变更请求:', { targetUuid, newRole });
      socketEventManager.emit('admin_assign_role', { targetUuid, role: newRole });
    },
    updateGameConfig: (config) => socketEventManager.emit('admin_update_game_config', config),
    muteUser: (targetUuid, durationMins) => socketEventManager.emit('admin_mute_user', { targetUuid, durationMins }),
    unmuteUser: (targetUuid) => socketEventManager.emit('admin_unmute_user', { targetUuid }),
    refreshUserRoles: () => socketEventManager.emit('request_user_roles'),
    // 新增：更新服务器设置
    updateSetting: (key, value) => {
      logger.log('⚙️ 更新服务器设置:', { key, value });
      socketEventManager.emit('admin_update_setting', { key, value });
    },
    // 新增：删除/隐藏内容
    deletePhoto: (id, url, reason) => socketEventManager.emit('delete_photo', { id, url, reason }),
    violatePhoto: (id, isViolated, reason) => socketEventManager.emit('violate_photo', { id, isViolated, reason }),
    deleteComment: (photoId, commentId) => socketEventManager.emit('delete_photo_comment', { photoId, commentId }),
    deleteMessage: (id) => socketEventManager.emit('admin_delete_message', { id }),
  };

  return {
    username, setUsername,
    password, setPassword,
    email, setEmail,
    userColor, setUserColor,
    role,
    userUuid,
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
    isConnected,
    isAuthenticating,
    isFreshLogin,
    setIsFreshLogin,
    photoMemoriesDuration,
    setPhotoMemoriesDuration
  };
};

