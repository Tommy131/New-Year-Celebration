import { networkInterfaces } from 'os';

/**
 * 获取本机所有 IPv4 地址
 * @returns {string[]}
 */
export function getLocalIPAddress() {
  const nets = networkInterfaces();
  const results = [];
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      // Compatibility for different node versions
      const familyV4Value = typeof net.family === 'string' ? 'IPv4' : 4;
      if (net.family === familyV4Value && !net.internal) {
        results.push(net.address);
      }
    }
  }
  return results;
}

/**
 * 获取客户端真实 IP (兼容 Cloudflare, Nginx 代理)
 * @param {import('socket.io').Socket} socket
 * @returns {string}
 */
export function getClientIP(socket) {
  return (
    socket.handshake.headers['cf-connecting-ip'] ||
    socket.handshake.headers['x-forwarded-for']?.split(',')[0].trim() ||
    socket.handshake.address
  );
}
