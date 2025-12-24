import React, { memo } from 'react';
import { UserIcon } from 'lucide-react';
import { RoleBadge } from '../../ui/common/RoleBadge';

const OnlineUserRow = ({ user }) => {
    return (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3 bg-white/5 rounded-xl border border-white/10 hover:bg-white/10 transition-all gap-2 sm:gap-4">
            {/* 用户身份信息 - 移动端优先显示 */}
            <div className="flex items-center gap-2 flex-shrink-0">
                <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center flex-shrink-0">
                    <UserIcon className="w-4 h-4 text-white/40" />
                </div>
                <span className="font-bold text-white whitespace-nowrap overflow-hidden text-ellipsis max-w-[120px] sm:max-w-[180px]" title={user.username}>
                    {user.username}
                </span>
                <RoleBadge role={user.role || 'user'} size="sm" className="flex-shrink-0" />
            </div>

            {/* 网络信息 (IP/Email) - 在移动端可截断 */}
            <div className="flex flex-col sm:items-end gap-1 min-w-0 flex-1">
                {user.ip && (
                    <span
                        className="text-[10px] font-mono text-white/40 bg-white/5 px-2 py-0.5 rounded border border-white/5 truncate w-full sm:w-auto text-left sm:text-right"
                        title={user.ip}
                    >
                        IP: {user.ip}
                    </span>
                )}
                {user.email && (
                    <span
                        className="text-[10px] font-mono text-white/20 truncate w-full sm:w-auto text-left sm:text-right opacity-60"
                        title={user.email}
                    >
                        {user.email}
                    </span>
                )}
            </div>
        </div>
    );
};

export default memo(OnlineUserRow);
