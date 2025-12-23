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
            <div className="grid grid-cols-8 text-[10px] uppercase font-bold text-white/40 mb-2 px-2 items-center">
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
