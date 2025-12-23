import { validateEmail } from '../../../../utils/validation';
import { LIMITS } from '../../../../utils/constants';

/**
 * Validates login form data.
 * @param {Object} data - Form data
 * @returns {string|null} Error message or null if valid
 */
export const validateLogin = ({ identifier, password }) => {
  if (!identifier || !identifier.trim()) {
    return '请输入账号或邮箱';
  }
  if (!password) {
    return '请输入密码';
  }
  return null;
};

/**
 * Validates registration form data.
 * @param {Object} data - Form data
 * @returns {string|null} Error message or null if valid
 */
export const validateRegister = ({ username, email, password }) => {
  if (!username || !username.trim()) {
    return '请输入昵称';
  }
  if (username.length < LIMITS.MIN_USERNAME_LENGTH) {
    return `昵称至少${LIMITS.MIN_USERNAME_LENGTH}个字符`;
  }
  if (!email || !email.trim()) {
    return '请输入邮箱';
  }
  if (!validateEmail(email)) {
    return '请输入有效的邮箱';
  }
  if (!password) {
    return '请输入密码';
  }
  if (password.length < LIMITS.MIN_PASSWORD_LENGTH) {
    return `密码至少${LIMITS.MIN_PASSWORD_LENGTH}位`;
  }
  return null;
};
