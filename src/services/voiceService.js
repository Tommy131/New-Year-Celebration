import { socketEventManager } from './socketEventManager';

/**
 * 语音消息服务
 */
export const voiceService = {
  /**
   * 发送语音消息
   * @param {Object} voiceData - 语音数据 { filePath, duration, fileSize }
   * @returns {Promise}
   */
  sendVoiceMessage: (voiceData) => {
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('发送超时'));
      }, 10000);

      socketEventManager.emit('send_voice_message', voiceData, (response) => {
        clearTimeout(timeout);
        if (response && response.success) {
          resolve(response);
        } else {
          reject(new Error(response?.message || '发送失败'));
        }
      });
    });
  },

  /**
   * 获取历史语音消息
   */
  getVoiceMessages: () => {
    socketEventManager.emit('get_voice_messages');
  },

  /**
   * 监听新语音消息
   * @param {Function} callback
   */
  onNewVoiceMessage: (callback) => {
    socketEventManager.on('new_voice_message', callback, 'voice_service');
  },

  /**
   * 监听语音消息被隐藏
   * @param {Function} callback
   */
  onVoiceMessageHidden: (callback) => {
    socketEventManager.on('voice_message_hidden', callback, 'voice_service');
  },

  /**
   * 监听语音消息被删除
   * @param {Function} callback
   */
  onVoiceMessageDeleted: (callback) => {
    socketEventManager.on('voice_message_deleted', callback, 'voice_service');
  },

  /**
   * 监听初始语音消息列表
   * @param {Function} callback
   */
  onInitialVoiceMessages: (callback) => {
    socketEventManager.on('initial_voice_messages', callback, 'voice_service');
  },

  /**
   * 移除语音消息监听器
   * @param {string} event
   */
  off: (event) => {
    socketEventManager.off(event, 'voice_service');
  }
};
