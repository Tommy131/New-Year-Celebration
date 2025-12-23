export const activeSessions = new Map(); // uuid -> socketId
export const socketUserMap = new Map(); // socketId -> uuid

/**
 * 获取在线用户的 UUID 列表
 */
export const getOnlineUuids = () => Array.from(activeSessions.keys());

/**
 * 根据 Socket 获取用户信息 (如果已登录)
 */
export const getUserBySocket = (socket) => socket.userData;

/**
 * 记录会话映射
 */
export const registerSession = (uuid, socketId) => {
    activeSessions.set(uuid, socketId);
    socketUserMap.set(socketId, uuid);
};

/**
 * 移除会话映射
 */
export const removeSession = (socketId) => {
    const uuid = socketUserMap.get(socketId);
    if (uuid) {
        // 只有当该 socket 是当前活跃会话时才删除 (防止多端登录导致的误删)
        if (activeSessions.get(uuid) === socketId) {
            activeSessions.delete(uuid);
        }
    }
    socketUserMap.delete(socketId);
    return uuid;
};
