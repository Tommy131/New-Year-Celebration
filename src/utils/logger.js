/**
 * 开发环境日志工具
 * 确保生产环境下不输出调试日志，仅保留错误日志
 */

const isDev = import.meta.env.DEV;

export const logger = {
  log: (...args) => {
    if (isDev) console.log(...args);
  },
  info: (...args) => {
    if (isDev) console.info(...args);
  },
  warn: (...args) => {
    if (isDev) console.warn(...args);
  },
  error: (...args) => {
    // 错误日志在所有环境下均保留，以便排查线上问题
    console.error(...args);
  }
};
