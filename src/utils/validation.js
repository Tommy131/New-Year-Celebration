export const validateEmail = (email) => {
  // 限止邮箱格式仅为数字、英文字母混合、包含指定标点符号 [.-_@]
  const regex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return regex.test(email);
};

export const validateUsername = (username) => {
  return username && username.trim().length > 0;
};
