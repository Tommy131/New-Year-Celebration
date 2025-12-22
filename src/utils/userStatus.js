/**
 * 用户状态工具函数集合
 * 用于统一处理用户的禁言、封禁等状态判断
 */

/**
 * 从userRolesMap中获取用户的实时状态
 * @param {string} userUuid - 用户UUID
 * @param {Object} userRolesMap - 用户权限映射表
 * @returns {Object} 包含is_muted, is_banned, role等信息的对象
 */
export const getUserStatus = (userUuid, userRolesMap) => {
  if (!userRolesMap || !userUuid) {
    return {
      role: 'user',
      isMuted: false,
      isBanned: false,
    };
  }

  const userData = userRolesMap[userUuid];

  if (!userData || typeof userData !== 'object') {
    // 如果userData是字符串，说明只包含role信息
    return {
      role: typeof userData === 'string' ? userData : 'user',
      isMuted: false,
      isBanned: false,
    };
  }

  return {
    role: userData.role || 'user',
    isMuted: !!userData.is_muted,
    isBanned: !!userData.is_banned,
    username: userData.username,
  };
};

/**
 * 检查用户是否被禁言
 * @param {string} userUuid - 用户UUID
 * @param {Object} userRolesMap - 用户权限映射表
 * @returns {boolean}
 */
export const isUserMuted = (userUuid, userRolesMap) => {
  const status = getUserStatus(userUuid, userRolesMap);
  return status.isMuted;
};

/**
 * 检查用户是否被封禁
 * @param {string} userUuid - 用户UUID
 * @param {Object} userRolesMap - 用户权限映射表
 * @returns {boolean}
 */
export const isUserBanned = (userUuid, userRolesMap) => {
  const status = getUserStatus(userUuid, userRolesMap);
  return status.isBanned;
};

/**
 * 检查用户是否受限（被禁言或封禁）
 * @param {string} userUuid - 用户UUID
 * @param {Object} userRolesMap - 用户权限映射表
 * @returns {boolean}
 */
export const isUserRestricted = (userUuid, userRolesMap) => {
  const status = getUserStatus(userUuid, userRolesMap);
  return status.isMuted || status.isBanned;
};

/**
 * 从消息对象中提取用户状态
 * @param {Object} message - 消息对象，包含user_uuid等信息
 * @param {Object} userRolesMap - 用户权限映射表
 * @returns {Object} 用户状态对象
 */
export const getMessageUserStatus = (message, userRolesMap) => {
  return getUserStatus(message.user_uuid, userRolesMap);
};

/**
 * 过滤被禁言或封禁的用户数据
 * @param {Array} users - 用户列表
 * @returns {Object} 包含不同状态用户的分类对象
 */
export const categorizeUsersByStatus = (users) => {
  const categorized = {
    active: [],
    muted: [],
    banned: [],
  };

  users.forEach(user => {
    const isMuted = Number(user.is_muted) === 1 || user.is_muted === true;
    const isBanned = Number(user.is_banned) === 1 || user.is_banned === true;

    if (isBanned) {
      categorized.banned.push(user);
    } else if (isMuted) {
      categorized.muted.push(user);
    } else {
      categorized.active.push(user);
    }
  });

  return categorized;
};

/**
 * 检查禁言是否已过期
 * @param {string} muteExpires - 禁言过期时间（ISO字符串）
 * @returns {boolean} true表示已过期
 */
export const isMuteExpired = (muteExpires) => {
  if (!muteExpires) return true;
  return new Date(muteExpires) <= new Date();
};

/**
 * 检查封禁是否已过期
 * @param {string} banExpires - 封禁过期时间（ISO字符串）
 * @returns {boolean} true表示已过期，null表示永久封禁
 */
export const isBanExpired = (banExpires) => {
  if (!banExpires) return null; // 永久封禁
  return new Date(banExpires) <= new Date();
};

/**
 * 获取状态剩余时间（分钟）
 * @param {string} expiresAt - 过期时间（ISO字符串）
 * @returns {number} 剩余分钟数，0表示已过期
 */
export const getRemainingMinutes = (expiresAt) => {
  if (!expiresAt) return Infinity;
  const remaining = new Date(expiresAt) - new Date();
  return Math.max(0, Math.ceil(remaining / 60000));
};
