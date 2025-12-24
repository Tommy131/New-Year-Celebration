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
        const hostname = window.location.hostname.toLowerCase();

        // 修正：使用 Vite 标准的环境变量判断
        const isProduction = import.meta.env.PROD || process.env.NODE_ENV === 'production';

        const isWhitelisted = SECURITY.DOMAIN_WHITELIST.some(domain => {
            const d = domain.toLowerCase();
            return hostname === d || hostname.endsWith('.' + d);
        });

        if (!isWhitelisted && isProduction) {
            console.error(`[Security] Unauthorized domain access: ${hostname}`);
            document.body.innerHTML = `
                <div style="height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; background: #0a0a0a; color: #ff4d4f; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; text-align: center; padding: 20px;">
                    <div style="font-size: 64px; margin-bottom: 20px;">⚠️</div>
                    <h1 style="margin: 0; font-size: 24px; letter-spacing: 1px;">访问被拒绝 (Access Denied)</h1>
                    <p style="color: #666; margin: 20px 0;">当前域名 [${hostname}] 未在授权白名单中</p>
                    <div style="background: #1a1a1a; padding: 15px 25px; rounded: 8px; border: 1px solid #333; color: #aaa; font-size: 14px;">
                        请联系管理员或访问官方发布地址
                    </div>
                </div>
            `;
            return;
        }

        // --- 2. 禁止 UI 交互 (禁止复制/拖拽/图片保存) ---
        const handleContextMenu = (e) => e.preventDefault();
        const handleSelectStart = (e) => e.preventDefault();
        const handleDragStart = (e) => e.preventDefault();

        // 特别针对图片的保护
        const handleImageDrag = (e) => {
            if (e.target.tagName === 'IMG') {
                e.preventDefault();
                return false;
            }
        };

        document.addEventListener('contextmenu', handleContextMenu);
        document.addEventListener('selectstart', handleSelectStart);
        document.addEventListener('dragstart', handleDragStart);
        document.addEventListener('drag', handleImageDrag);

        // 添加全局样式禁止图片选择和拖拽
        const styleElement = document.createElement('style');
        styleElement.textContent = `
            img {
                -webkit-user-select: none !important;
                -moz-user-select: none !important;
                -ms-user-select: none !important;
                user-select: none !important;
                -webkit-user-drag: none !important;
                -webkit-touch-callout: none !important;
                pointer-events: auto !important;
            }
        `;
        document.head.appendChild(styleElement);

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

        // --- 4. 强力调试器检测与熔断 (Anti-Debugger Enhanced) ---
        let debuggerTimer;
        if (!isAdmin) {
            debuggerTimer = setInterval(() => {
                const start = performance.now();

                // 触发调试断点
                (function () { return false; }['constructor']('debugger')['call']());

                // 检测是否发生了断点暂停 (如果时间差超过 100ms，说明被人为/断点暂停了)
                if (performance.now() - start > 100) {
                    console.clear();
                    // 1. 熔断页面渲染
                    document.body.innerHTML = `
                        <div style="height: 100vh; background: #000; color: #ff0000; display: flex; flex-direction: column; align-items: center; justify-content: center; font-family: monospace; z-index: 999999;">
                            <h1 style="font-size: 3rem; margin-bottom: 1rem;">🚫 403 Forbidden</h1>
                            <p style="font-size: 1.2rem; opacity: 0.8;">非法调试操作已被拦截 (Illegal Debugging Detected)</p>
                            <p style="font-size: 0.9rem; color: #666; margin-top: 2rem;">System Lockdown Initiated.</p>
                        </div>
                    `;

                    // 2. 冻结核心对象
                    try {
                        Object.freeze(document);
                        Object.freeze(window);
                    } catch (e) { }

                    // 3. 阻断后续操作
                    window.location.reload = function () { };

                    // 4. 抛出致命错误终止执行栈
                    throw new Error('Security Violation: Debugger Connected');
                }
            }, SECURITY.DEVTOOLS_POLLING_INTERVAL || 1000);
        }

        return () => {
            document.removeEventListener('contextmenu', handleContextMenu);
            document.removeEventListener('selectstart', handleSelectStart);
            document.removeEventListener('dragstart', handleDragStart);
            document.removeEventListener('drag', handleImageDrag);
            document.removeEventListener('keydown', handleKeyDown);
            if (debuggerTimer) clearInterval(debuggerTimer);
            if (styleElement && styleElement.parentNode) {
                styleElement.parentNode.removeChild(styleElement);
            }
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
