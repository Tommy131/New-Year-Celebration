import React from 'react';
import { Crown, ShieldCheck, User } from 'lucide-react';
import { ROLES } from '../../../utils/constants';
import { getRoleBadgeClass } from '../../../utils/classNames';

/**
 * 用户角色徽章组件
 * 统一显示用户的权限等级（Root/Admin/User）
 */
export const RoleBadge = ({ role, size = 'default', showIcon = true }) => {
    const icons = {
        [ROLES.ROOT]: Crown,
        [ROLES.ADMIN]: ShieldCheck,
        [ROLES.USER]: User,
    };

    const labels = {
        [ROLES.ROOT]: 'ROOT',
        [ROLES.ADMIN]: 'ADMIN',
        [ROLES.USER]: 'USER',
    };

    const Icon = icons[role] || icons[ROLES.USER];
    const label = labels[role] || labels[ROLES.USER];

    const iconSizes = {
        sm: 'w-2.5 h-2.5',
        default: 'w-3 h-3',
        lg: 'w-4 h-4',
    };

    return (
        <div className={getRoleBadgeClass(role, { size })}>
            {showIcon && <Icon className={iconSizes[size]} />}
            <span>{label}</span>
        </div>
    );
};
