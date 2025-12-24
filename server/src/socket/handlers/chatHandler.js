import { broadcastUserList, broadcastUserRoles, broadcastOnlineUsers } from '../broadcasters.js';
import { logger } from '../../utils/logger.js';
import { chatService } from '../../services/chatService.js';
import { socketResponse } from '../../utils/responseHelper.js';
import { database } from '../../database.js';

export default function chatHandlers(io, socket) {
    // 处理获取历史消息请求
    socket.on('get_messages', () => {
        if (!socket.userData) {
            return socketResponse.error(socket, 'error', { message: '认证信息丢失，请刷新或等待重连', code: 'UNAUTHORIZED' });
        }
        try {
            const recentMessages = database.getRecentMessages();
            const formattedMessages = recentMessages.map(m => ({
                ...m,
                user: m.username,
                time: m.created_at
            }));
            socket.emit('initial_messages', formattedMessages);
            // logger.socket(socket.id, 'get_messages', `Sent ${formattedMessages.length} messages`);
        } catch (error) {
            logger.error('Failed to get messages', error);
            socket.emit('initial_messages', []);
        }
    });

    // 处理获取历史祝福请求
    socket.on('get_wishes', () => {
        if (!socket.userData) return;
        try {
            const recentWishes = database.getRecentWishes();
            const formattedWishes = recentWishes.map(w => ({
                ...w,
                user: w.username,
                time: w.created_at
            }));
            socket.emit('initial_wishes', formattedWishes);
            // logger.socket(socket.id, 'get_wishes', `Sent ${formattedWishes.length} wishes`);
        } catch (error) {
            logger.error('Failed to get wishes', error);
            socket.emit('initial_wishes', []);
        }
    });

    socket.on('send_message', (payload) => {
        if (!socket.userData) {
            return socketResponse.error(socket, 'error', { message: '认证状态已失效，正在尝试自动恢复...', code: 'UNAUTHORIZED' });
        }

        try {
            const result = chatService.sendMessage(socket.userData.uuid, payload);

            if (result.unmuted) {
                broadcastUserList(io);
                broadcastUserRoles(io);
                broadcastOnlineUsers(io);
            }

            const { cleanText, ...messageData } = result;
            io.emit('new_message', messageData);
            logger.socket(socket.id, 'send_message', `[Global] [${messageData.user}]: ${cleanText.substring(0, 20)}...`);
        } catch (error) {
            if (error.code === 'USER_BANNED') {
                socket.emit('force_disconnect', { message: '你已被封禁' });
                return socket.disconnect();
            }

            if (error.code === 'AUTO_MUTED') {
                broadcastUserList(io);
                broadcastUserRoles(io);
                broadcastOnlineUsers(io);
            }

            socketResponse.error(socket, 'error', {
                message: error.message || '发送失败',
                code: error.code
            });
        }
    });

    socket.on('send_wish', (payload) => {
        if (!socket.userData) return;

        try {
            const wishData = chatService.sendWish(socket.userData.uuid, payload);
            io.emit('new_wish', wishData);
            logger.socket(socket.id, 'send_wish', `[${wishData.user}]: ${wishData.text.substring(0, 20)}...`);
        } catch (error) {
            if (error.code === 'USER_BANNED') {
                return socket.disconnect();
            }

            socketResponse.error(socket, 'wish_error', {
                message: error.message || '许愿失败',
                code: error.code
            });
        }
    });
}
