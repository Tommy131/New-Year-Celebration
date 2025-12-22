import { ROLES } from './constants';

/**
 * 权限检查工具函数集合
 */

/**
 * 检查用户是否为管理员（包括Root）
 * @param {string} role - 用户角色
 * @returns {boolean}
 */
export const isAdmin = (role) => {
  return role === ROLES.ADMIN || role === ROLES.ROOT;
};

/**
 * 检查用户是否为Root管理员
 * @param {string} role - 用户角色
 * @returns {boolean}
 */
export const isRoot = (role) => {
  return role === ROLES.ROOT;
};

/**
 * 检查用户是否为普通用户
 * @param {string} role - 用户角色
 * @returns {boolean}
 */
export const isRegularUser = (role) => {
  return role === ROLES.USER || !role;
};

/**
 * 检查用户A是否可以封禁用户B
 * @param {string} userRole - 执行者角色
 * @param {string} targetRole - 目标用户角色
 * @param {string} currentUsername - 执行者用户名
 * @param {string} targetUsername - 目标用户名
 * @returns {boolean}
 */
export const canBanUser = (userRole, targetRole, currentUsername, targetUsername) => {
  // 不能封禁自己
  if (currentUsername === targetUsername) return false;

  // 不能封禁Root
  if (targetRole === ROLES.ROOT) return false;

  // Root可以封禁任何人（除了自己）
  if (userRole === ROLES.ROOT) return true;

  // Admin不能封禁其他Admin
  if (userRole === ROLES.ADMIN && targetRole === ROLES.ADMIN) return false;

  // Admin可以封禁普通用户
  if (userRole === ROLES.ADMIN && targetRole === ROLES.USER) return true;

  return false;
};

/**
 * 检查用户A是否可以禁言用户B
 * @param {string} userRole - 执行者角色
 * @param {string} targetRole - 目标用户角色
 * @returns {boolean}
 */
export const canMuteUser = (userRole, targetRole) => {
  // 不能禁言Root
  if (targetRole === ROLES.ROOT) return false;

  // 必须是管理员
  if (!isAdmin(userRole)) return false;

  return true;
};

/**
 * 检查用户是否可以修改其他用户的权限
 * @param {string} userRole - 执行者角色
 * @param {string} targetUuid - 目标用户UUID
 * @param {string} currentUuid - 执行者UUID
 * @returns {boolean}
 */
export const canChangeRole = (userRole, targetUuid, currentUuid) => {
  // 只有Root可以修改权限
  if (!isRoot(userRole)) return false;

  // 不能修改自己的权限
  if (targetUuid === currentUuid) return false;

  return true;
};

/**
 * 获取用户可见的数据字段（基于权限）
 * @param {string} role - 用户角色
 * @returns {Array<string>} 可见字段列表
 */
export const getVisibleUserFields = (role) => {
  const baseFields = ['username', 'role'];

  if (isRoot(role)) {
    return [...baseFields, 'ip', 'email', 'uuid'];
  }

  if (isAdmin(role)) {
    return [...baseFields, 'ip'];
  }

  return baseFields;
};

/**
 * 根据角色过滤用户数据
 * @param {Object} user - 用户对象
 * @param {string} viewerRole - 查看者角色
 * @returns {Object} 过滤后的用户对象
 */
export const filterUserDataByRole = (user, viewerRole) => {
  const visibleFields = getVisibleUserFields(viewerRole);
  const filtered = {};

  visibleFields.forEach(field => {
    if (user[field] !== undefined) {
      filtered[field] = user[field];
    }
  });

  return filtered;
};
