import React, { memo } from 'react';
import { UserIcon } from 'lucide-react';
import { RoleBadge } from '../../ui/common/RoleBadge';

const OnlineUserRow = ({ user }) => {
    return (
        <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/10 hover:bg-white/10 transition-colors">
            <div className="flex items-center gap-3">
                <UserIcon className="w-4 h-4 text-white/40" />
                <span className="font-bold text-white">{user.username}</span>
                <RoleBadge role={user.role || 'user'} size="sm" />
            </div>
            <div className="text-right flex flex-col items-end gap-1">
                {user.ip && (
                    <span className="text-[10px] font-mono text-white/40 bg-white/5 px-1.5 py-0.5 rounded border border-white/5">
                        IP: {user.ip}
                    </span>
                )}
                {user.email && (
                    <span className="text-[10px] font-mono text-white/30 truncate max-w-[120px]">
                        {user.email}
                    </span>
                )}
            </div>
        </div>
    );
};

export default memo(OnlineUserRow);
