import { broadcastUserList, broadcastUserRoles, broadcastOnlineUsers } from '../broadcasters.js';
import { logger } from '../../utils/logger.js';
import { chatService } from '../../services/chatService.js';
import { socketResponse } from '../../utils/responseHelper.js';

export default function chatHandlers(io, socket) {
    socket.on('send_message', (payload) => {
        if (!socket.userData) return;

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
