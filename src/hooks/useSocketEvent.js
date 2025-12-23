import { useEffect } from 'react';
import { socketEventManager } from '../services/socketEventManager';

/**
 * 通用Socket事件Hook
 * @param {Object} handlers - 事件处理器对象 { eventName: handler }
 * @param {Array} deps - 依赖数组
 * @param {string} namespace - 命名空间
 */
export const useSocketEvent = (handlers, deps = [], namespace = 'default') => {
  useEffect(() => {
    if (!handlers || Object.keys(handlers).length === 0) return;

    socketEventManager.onMultiple(handlers, namespace);

    return () => {
      socketEventManager.offNamespace(namespace);
    };
  }, deps);
};

/**
 * 单个Socket事件Hook
 * @param {string} event - 事件名
 * @param {Function} handler - 处理函数
 * @param {Array} deps - 依赖数组
 */
export const useSingleSocketEvent = (event, handler, deps = []) => {
  useEffect(() => {
    if (!event || !handler) return;

    const key = `single_${Date.now()}`;
    socketEventManager.on(event, handler, key);

    return () => {
      socketEventManager.off(event, key);
    };
  }, deps);
};

/**
 * Socket发射器Hook - 返回emit函数
 * @param {string} event - 事件名
 */
export const useSocketEmit = (event) => {
  return (data) => socketEventManager.emit(event, data);
};
