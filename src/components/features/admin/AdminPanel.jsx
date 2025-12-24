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
        { id: 'users', label: '用户', fullLabel: '用户管理', count: userList.length, icon: Users },
        { id: 'bans', label: '封禁', fullLabel: '封禁记录', count: bannedUsers.length, icon: History },
        { id: 'mutes', label: '禁言', fullLabel: '禁言记录', count: mutedUsers.length, icon: Clock },
        { id: 'profanity', label: '词库', fullLabel: '词库管理', count: null, icon: Ban },
        { id: 'settings', label: '设置', fullLabel: '服务器设置', count: null, icon: Settings },
    ];

    return (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-xl flex items-center justify-center sm:p-4">
            <div className="bg-gray-900 border-0 sm:border sm:border-white/20 sm:rounded-2xl w-full h-full sm:h-auto sm:max-w-5xl sm:max-h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="p-3 sm:p-4 border-b border-white/10 flex items-center justify-between bg-black/20 flex-shrink-0">
                    <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1">
                        <ShieldAlert className="text-yellow-500 w-5 h-5 sm:w-6 sm:h-6 flex-shrink-0" />
                        <h2 className="text-base sm:text-xl font-bold text-white truncate">
                            <span className="hidden sm:inline">管理控制台</span>
                            <span className="sm:hidden">控制台</span>
                            <span className="text-[10px] sm:text-xs font-normal text-white/40 ml-1 sm:ml-2">({role.toUpperCase()})</span>
                        </h2>
                        <div className="hidden sm:block">
                            <ConnectionStatus />
                        </div>
                    </div>
                    <button onClick={onClose} className="p-1.5 sm:p-2 hover:bg-white/10 rounded-full text-white/60 transition flex-shrink-0">
                        <X className="w-5 h-5 sm:w-6 sm:h-6" />
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-white/10 bg-black/10 overflow-x-auto custom-scrollbar flex-shrink-0">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`px-3 sm:px-6 py-2 sm:py-3 text-xs sm:text-sm font-medium transition whitespace-nowrap flex items-center gap-1.5 sm:gap-2 flex-shrink-0 ${activeTab === tab.id
                                ? 'text-yellow-500 border-b-2 border-yellow-500 bg-white/5'
                                : 'text-white/60 hover:text-white'
                                }`}
                        >
                            <tab.icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                            <span className="sm:hidden">{tab.label}</span>
                            <span className="hidden sm:inline">{tab.fullLabel}</span>
                            {tab.count !== null && <span className="text-[10px] sm:text-xs">({tab.count})</span>}
                        </button>
                    ))}
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-2 sm:p-4 space-y-2 sm:space-y-4 custom-scrollbar bg-black/40">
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
