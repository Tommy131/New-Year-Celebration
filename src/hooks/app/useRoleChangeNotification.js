import { useEffect } from 'react';
import { ROLES } from '../../utils/constants';

/**
 * Hook for handling role change notifications.
 * @param {Object} params
 * @param {boolean} params.isLoggedIn - Whether user is logged in
 * @param {string} params.username - Current username
 * @param {Function} params.setNotification - Notification setter
 */
export const useRoleChangeNotification = ({ isLoggedIn, username, setNotification }) => {
    useEffect(() => {
        if (!isLoggedIn) return;

        const handleRoleUpdate = (event) => {
            const data = event.detail;

            if (data.type === 'ROLE_CHANGED') {
                if (data.username === username) {
                    const roleLabel = data.newRole === ROLES.ROOT
                        ? 'ROOT'
                        : data.newRole === ROLES.ADMIN
                            ? '管理员'
                            : '普通用户';

                    setNotification({
                        title: '权限变更',
                        message: `您的权限已变更为: ${roleLabel}`,
                        type: data.newRole === ROLES.USER ? 'warning' : 'success'
                    });
                }
            }
        };

        window.addEventListener('roleUpdate', handleRoleUpdate);
        return () => {
            window.removeEventListener('roleUpdate', handleRoleUpdate);
        };
    }, [isLoggedIn, username, setNotification]);
};
