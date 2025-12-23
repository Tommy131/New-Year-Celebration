import React, { useEffect } from 'react';
import { SECURITY, ROLES } from '../../../utils/constants';

/**
 * SecurityGuard - 全局安全守卫
 * 功能：
 * 1. 禁止右键菜单、选择、复制、保存源码。
 * 2. 域名白名单校验（防止盗链/反扒）。
 * 3. 针对非管理员持续触发调试器干扰（防止逆向）。
 */
export const SecurityGuard = ({ userRole }) => {
    const isAdmin = userRole === ROLES.ADMIN || userRole === ROLES.ROOT;

    useEffect(() => {
        // --- 1. 域名安全性校验 (反扒) ---
        const hostname = window.location.hostname;
        const isWhitelisted = SECURITY.DOMAIN_WHITELIST.some(domain =>
            hostname === domain || hostname.endsWith('.' + domain)
        );

        if (!isWhitelisted && process.env.NODE_ENV === 'production') {
            document.body.innerHTML = `
                <div style="height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; background: #000; color: #ff0000; font-family: sans-serif; text-align: center; padding: 20px;">
                    <h1>⚠️ 访问被拒绝 (Access Denied)</h1>
                    <p>当前域名未经授权，请访问官方地址。</p>
                    <p>Host: ${hostname}</p>
                </div>
            `;
            return;
        }

        // --- 2. 禁止 UI 交互 (禁止复制/拖拽) ---
        const handleContextMenu = (e) => e.preventDefault();
        const handleSelectStart = (e) => e.preventDefault();
        const handleDragStart = (e) => e.preventDefault();

        document.addEventListener('contextmenu', handleContextMenu);
        document.addEventListener('selectstart', handleSelectStart);
        document.addEventListener('dragstart', handleDragStart);

        // --- 3. 键盘快捷键屏蔽 (禁止 F12, Ctrl+S, Ctrl+U, Ctrl+Shift+I) ---
        const handleKeyDown = (e) => {
            // 禁止 F12
            if (e.keyCode === 123) {
                e.preventDefault();
                return false;
            }

            // 禁止 Ctrl+S (保存网页)
            if (e.ctrlKey && e.keyCode === 83) {
                e.preventDefault();
                return false;
            }

            // 禁止 Ctrl+U (查看源码)
            if (e.ctrlKey && e.keyCode === 85) {
                e.preventDefault();
                return false;
            }

            // 禁止 Ctrl+Shift+I (打开调试台)
            if (e.ctrlKey && e.shiftKey && e.keyCode === 73) {
                e.preventDefault();
                return false;
            }
        };

        document.addEventListener('keydown', handleKeyDown);

        // --- 4. 调试器干扰 (反逆向 - 仅针对非管理员) ---
        let debuggerTimer;
        if (!isAdmin) {
            debuggerTimer = setInterval(() => {
                // 这个 debugger 语句会在开发者工具打开时生效，导致程序暂停
                // 从而让非专业人士极难调试
                (function () { return false; }['constructor']('debugger')['call']());
            }, SECURITY.DEVTOOLS_POLLING_INTERVAL);
        }

        return () => {
            document.removeEventListener('contextmenu', handleContextMenu);
            document.removeEventListener('selectstart', handleSelectStart);
            document.removeEventListener('dragstart', handleDragStart);
            document.removeEventListener('keydown', handleKeyDown);
            if (debuggerTimer) clearInterval(debuggerTimer);
        };
    }, [isAdmin, userRole]);

    // 添加 CSS 禁用选择
    useEffect(() => {
        const style = document.createElement('style');
        style.innerHTML = `
            * {
                -webkit-user-select: none !important;
                -moz-user-select: none !important;
                -ms-user-select: none !important;
                user-select: none !important;
                -webkit-user-drag: none !important;
            }
            input, textarea {
                -webkit-user-select: text !important;
                -moz-user-select: text !important;
                -ms-user-select: text !important;
                user-select: text !important;
            }
        `;
        document.head.appendChild(style);
        return () => document.head.removeChild(style);
    }, []);

    return null; // 此组件仅负责逻辑，不渲染内容
};
