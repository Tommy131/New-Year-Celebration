import React, { useState, useMemo } from 'react';
import { ShieldAlert, Users, Ban, X, Clock, History, Settings } from 'lucide-react';
import { isRoot as checkIsRoot } from '../../../utils/permissions';
import { categorizeUsersByStatus } from '../../../utils/userStatus';
import { ConnectionStatus } from '../../ui/common/ConnectionStatus';

// Import refactored tab components
import UsersTab from './tabs/UsersTab';
import BansTab from './tabs/BansTab';
import MutesTab from './tabs/MutesTab';
import ProfanityTab from './tabs/ProfanityTab';
import SettingsTab from './tabs/SettingsTab';

export const AdminPanel = ({ role, currentUser, profanityList, userList, adminActions, onClose, onInspectUser }) => {
    const [activeTab, setActiveTab] = useState('users');

    // 权限检查
    const isRoot = useMemo(() => checkIsRoot(role), [role]);

    // 用户分类
    const { banned: bannedUsers, muted: mutedUsers } = useMemo(
        () => categorizeUsersByStatus(userList),
        [userList]
    );

    const tabs = [
        { id: 'users', label: '用户管理', count: userList.length, icon: Users },
        { id: 'bans', label: '封禁记录', count: bannedUsers.length, icon: History },
        { id: 'mutes', label: '禁言记录', count: mutedUsers.length, icon: Clock },
        { id: 'profanity', label: '词库管理', count: null, icon: Ban },
        { id: 'settings', label: '服务器设置', count: null, icon: Settings },
    ];

    return (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-xl flex items-center justify-center p-4">
            <div className="bg-gray-900 border border-white/20 rounded-2xl w-full max-w-5xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="p-4 border-b border-white/10 flex items-center justify-between bg-black/20">
                    <div className="flex items-center gap-2">
                        <ShieldAlert className="text-yellow-500 w-6 h-6" />
                        <h2 className="text-xl font-bold text-white">管理控制台 <span className="text-xs font-normal text-white/40 ml-2">({role.toUpperCase()})</span></h2>
                        <ConnectionStatus />
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full text-white/60 transition">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-white/10 bg-black/10 overflow-x-auto custom-scrollbar">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`px-6 py-3 text-sm font-medium transition whitespace-nowrap flex items-center gap-2 ${activeTab === tab.id
                                ? 'text-yellow-500 border-b-2 border-yellow-500 bg-white/5'
                                : 'text-white/60 hover:text-white'
                                }`}
                        >
                            <tab.icon className="w-4 h-4" />
                            {tab.label} {tab.count !== null && `(${tab.count})`}
                        </button>
                    ))}
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-black/40">
                    {activeTab === 'users' && (
                        <UsersTab
                            userList={userList}
                            role={role}
                            currentUser={currentUser}
                            isRoot={isRoot}
                            adminActions={adminActions}
                            onInspectUser={onInspectUser}
                        />
                    )}

                    {activeTab === 'bans' && (
                        <BansTab
                            bannedUsers={bannedUsers}
                            adminActions={adminActions}
                        />
                    )}

                    {activeTab === 'mutes' && (
                        <MutesTab
                            mutedUsers={mutedUsers}
                            adminActions={adminActions}
                        />
                    )}

                    {activeTab === 'profanity' && (
                        <ProfanityTab
                            profanityList={profanityList}
                            adminActions={adminActions}
                        />
                    )}

                    {activeTab === 'settings' && (
                        <SettingsTab
                            isRoot={isRoot}
                            adminActions={adminActions}
                        />
                    )}
                </div>
            </div>
        </div>
    );
};
