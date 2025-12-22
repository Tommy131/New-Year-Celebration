// 本地存储 API 模拟
export const localStorageAPI = {
  set: async (key, value) => {
    localStorage.setItem(key, value);
    return { key, value };
  },

  get: async (key) => {
    const value = localStorage.getItem(key);
    return value ? { key, value } : null;
  },

  list: async (prefix) => {
    const keys = Object.keys(localStorage).filter(k => k.startsWith(prefix));
    return { keys };
  },

  delete: async (key) => {
    localStorage.removeItem(key);
    return { key, deleted: true };
  }
};
