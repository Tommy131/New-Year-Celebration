import { socket } from './socket';
import { logger } from '../utils/logger';

/**
 * Socket事件管理器 - 统一管理所有socket事件的订阅和取消订阅
 */
class SocketEventManager {
  constructor() {
    this.eventHandlers = new Map();
  }

  /**
   * 注册事件处理器
   * @param {string} event - 事件名
   * @param {Function} handler - 处理函数
   * @param {string} [key] - 唯一标识符（可选，用于同一事件多个处理器）
   */
  on(event, handler, key = 'default') {
    const eventKey = `${event}_${key}`;

    if (this.eventHandlers.has(eventKey)) {
      logger.warn(`事件处理器已存在: ${eventKey}`);
      return;
    }

    socket.on(event, handler);
    this.eventHandlers.set(eventKey, { event, handler });
  }


  /**
   * 批量注册事件处理器
   * @param {Object} handlers - { eventName: handlerFunction }
   * @param {string} [namespace] - 命名空间
   */
  onMultiple(handlers, namespace = 'default') {
    Object.entries(handlers).forEach(([event, handler]) => {
      this.on(event, handler, namespace);
    });
  }

  /**
   * 移除事件处理器
   * @param {string} event - 事件名
   * @param {string} [key] - 唯一标识符
   */
  off(event, key = 'default') {
    const eventKey = `${event}_${key}`;
    const handlerInfo = this.eventHandlers.get(eventKey);

    if (handlerInfo) {
      socket.off(handlerInfo.event, handlerInfo.handler);
      this.eventHandlers.delete(eventKey);
    }
  }

  /**
   * 批量移除事件处理器
   * @param {Array} events - 事件名数组
   * @param {string} [namespace] - 命名空间
   */
  offMultiple(events, namespace = 'default') {
    events.forEach(event => this.off(event, namespace));
  }

  /**
   * 移除某个命名空间下的所有事件
   * @param {string} namespace - 命名空间
   */
  offNamespace(namespace) {
    const keysToRemove = [];

    this.eventHandlers.forEach((value, key) => {
      if (key.endsWith(`_${namespace}`)) {
        keysToRemove.push(key);
      }
    });

    keysToRemove.forEach(key => {
      const handlerInfo = this.eventHandlers.get(key);
      socket.off(handlerInfo.event, handlerInfo.handler);
      this.eventHandlers.delete(key);
    });
  }

  /**
   * 发送socket事件
   * @param {string} event - 事件名
   * @param {*} data - 数据
   * @param {Function} [callback] - 成功处理后的回调(ack)
   */
  emit(event, data, callback) {
    if (typeof data === 'function') {
      callback = data;
      data = undefined;
    }

    if (callback) {
      socket.emit(event, data, callback);
    } else {
      socket.emit(event, data);
    }
  }

  /**
   * 清除所有事件处理器
   */
  clear() {
    this.eventHandlers.forEach(({ event, handler }) => {
      socket.off(event, handler);
    });
    this.eventHandlers.clear();
  }

  /**
   * 获取当前注册的事件数量
   */
  getEventCount() {
    return this.eventHandlers.size;
  }

  /**
   * 检查事件是否已注册
   */
  hasEvent(event, key = 'default') {
    return this.eventHandlers.has(`${event}_${key}`);
  }
}

// 导出单例
export const socketEventManager = new SocketEventManager();

/**
 * Socket事件配置生成器 - 用于各个hook
 */
export const createEventConfig = (handlers, namespace) => ({
  handlers,
  namespace,
  register: () => socketEventManager.onMultiple(handlers, namespace),
  unregister: () => socketEventManager.offNamespace(namespace)
});
