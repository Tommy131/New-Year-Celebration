import React, { memo } from 'react';
import { ArrowUpDown } from 'lucide-react';
import UserRow from './UserRow';
import { useAdminUsers } from '../hooks/useAdminUsers';

const UsersTab = ({ userList, role, currentUser, isRoot, adminActions, onInspectUser }) => {
    const {
        sortedUserList,
        sortByDateDesc,
        toggleSort,
        muteDurationInput,
        setMuteDurationInput
    } = useAdminUsers(userList);

    return (
        <div className="space-y-2">
            {/* Desktop Header */}
            <div className="hidden md:grid grid-cols-8 text-[10px] uppercase font-bold text-white/40 mb-2 px-2 items-center">
                <div className="col-span-2">基本资料</div>
                <div className="col-span-2">邮箱 / 网络地址</div>
                <div>核心状态</div>
                <div className="col-span-3 flex justify-end gap-2 px-2 items-center">
                    <span className="text-[9px] mr-2">禁言时长 (分):</span>
                    <input
                        type="number"
                        value={muteDurationInput}
                        onChange={(e) => setMuteDurationInput(Number(e.target.value))}
                        className="w-12 bg-black/40 border border-white/10 rounded px-1.5 py-0.5 text-white mr-4 outline-none focus:border-yellow-500/50"
                    />
                    <button onClick={toggleSort} className="flex items-center gap-1 hover:text-yellow-500 transition">
                        <ArrowUpDown className="w-3 h-3" /> {sortByDateDesc ? '最新' : '最早'}
                    </button>
                </div>
            </div>

            {/* Mobile Controls */}
            <div className="md:hidden flex items-center justify-between gap-2 mb-3 px-2">
                <div className="flex items-center gap-2 text-xs text-white/60">
                    <span>禁言时长:</span>
                    <input
                        type="number"
                        value={muteDurationInput}
                        onChange={(e) => setMuteDurationInput(Number(e.target.value))}
                        className="w-14 bg-black/40 border border-white/10 rounded px-2 py-1 text-white text-xs outline-none focus:border-yellow-500/50"
                    />
                    <span>分钟</span>
                </div>
                <button onClick={toggleSort} className="flex items-center gap-1 text-xs text-white/60 hover:text-yellow-500 transition">
                    <ArrowUpDown className="w-3 h-3" /> {sortByDateDesc ? '最新' : '最早'}
                </button>
            </div>

            {sortedUserList.map(user => (
                <UserRow
                    key={user.uuid}
                    user={user}
                    currentUser={currentUser}
                    role={role}
                    isRoot={isRoot}
                    muteDurationInput={muteDurationInput}
                    adminActions={adminActions}
                    onInspectUser={onInspectUser}
                />
            ))}
        </div>
    );
};

export default memo(UsersTab);
