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

  // Username format validation: only letters, numbers, and Chinese characters
  const usernameRegex = /^[a-zA-Z0-9\u4e00-\u9fa5]+$/;
  if (!usernameRegex.test(username)) {
    return '昵称仅支持中文、字母及数字，且不能包含空格或特殊符号';
  }

  if (!email || !email.trim()) {
    return '请输入邮箱';
  }
  if (!validateEmail(email)) {
    return '邮箱格式不正确，仅支持数字、字母及 . - _ @ 符号';
  }
  if (!password) {
    return '请输入密码';
  }
  if (password.length < LIMITS.MIN_PASSWORD_LENGTH) {
    return `密码至少${LIMITS.MIN_PASSWORD_LENGTH}位`;
  }

  // Password complexity validation: only letters, numbers, and _-!@
  const passwordRegex = /^[a-zA-Z0-9_\-!@]+$/;
  if (!passwordRegex.test(password)) {
    return '密码仅支持字母、数字及 _ - ! @ 符号，且不能包含空格';
  }

  return null;
};
