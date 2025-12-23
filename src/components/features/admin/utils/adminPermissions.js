import { ROLES } from '../../../../utils/constants';

/**
 * Checks if the current user can perform administrative actions on a target user.
 *
 * @param {Object} params
 * @param {string} params.currentUser - The username of the currently logged-in user.
 * @param {string} params.currentUserRole - The role of the currently logged-in user.
 * @param {Object} params.targetUser - The user object to check permission against.
 * @returns {Object} An object containing boolean flags for different permissions.
 */
export const getAdminPermissions = ({ currentUser, currentUserRole, targetUser }) => {
    const isRoot = currentUserRole === ROLES.ROOT;
    const isTargetRoot = targetUser.role === ROLES.ROOT;
    const isSelf = targetUser.username === currentUser;
    const isTargetAdmin = targetUser.role === ROLES.ADMIN;

    // Root cannot be touched by anyone
    if (isTargetRoot) {
        return {
            canBan: false,
            canMute: false,
            canAssignRole: false,
            canUnban: false,
            canUnmute: false
        };
    }

    // Cannot ban/mute/assign role to self
    if (isSelf) {
        return {
            canBan: false,
            canMute: false,
            canAssignRole: false,
            canUnban: false,
            canUnmute: false
        };
    }

    // Non-root admins cannot ban/assign roles to other admins
    const canManageAdmin = isRoot;

    return {
        canBan: isTargetAdmin ? canManageAdmin : true,
        canMute: true, // Generally anyone with admin access can mute/unmute non-root
        canAssignRole: isRoot, // Only root can promote/demote
        canUnban: true,
        canUnmute: true
    };
};
