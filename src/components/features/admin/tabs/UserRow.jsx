import React, { memo } from 'react';
import { RefreshCw, Clock, Ban, UserPlus, Globe, Eye } from 'lucide-react';
import { ROLES } from '../../../../utils/constants';
import { RoleBadge, StatusIndicator } from '../../../ui/common';
import { getAdminPermissions } from '../utils/adminPermissions';

const UserRow = ({ user, currentUser, role, isRoot, muteDurationInput, adminActions, onInspectUser }) => {
    const permissions = getAdminPermissions({
        currentUser,
        currentUserRole: role,
        targetUser: user
    });

    const status = user.is_banned ? 'banned' : user.is_muted ? 'muted' : 'online';
    const statusLabel = user.is_banned ? '已封印' : user.is_muted ? '禁言中' : '正常';

    return (
        <>
            {/* Desktop Layout */}
            <div className="hidden md:grid grid-cols-8 items-center bg-white/5 border border-white/10 rounded-xl p-3 hover:bg-white/10 transition group">
                <div className="col-span-2">
                    <div className="text-sm font-bold text-white flex items-center gap-2">
                        {user.username}
                        <RoleBadge role={user.role || ROLES.USER} size="sm" />
                    </div>
                    <div className="text-[9px] text-white/20 font-mono mt-0.5 truncate pr-4">{user.uuid}</div>
                </div>
                <div className="col-span-2 space-y-1">
                    <div className="text-[11px] text-white/60 truncate">{user.email || '私密'}</div>
                    {isRoot && user.ip && (
                        <div className="text-[10px] text-blue-400 font-mono flex items-center gap-1">
                            <Globe className="w-2.5 h-2.5" /> {user.ip}
                        </div>
                    )}
                </div>
                <div>
                    <StatusIndicator status={status} label={statusLabel} />
                </div>
                <div className="col-span-3 flex justify-end gap-2">
                    {user.role !== ROLES.ROOT && (
                        <>
                            {user.is_muted ? (
                                <button
                                    onClick={() => adminActions.unmuteUser(user.uuid)}
                                    className="p-2 rounded-lg bg-green-600/10 text-green-500 hover:bg-green-600 hover:text-white transition-all shadow-lg"
                                    title="解除禁言"
                                >
                                    <RefreshCw className="w-4 h-4" />
                                </button>
                            ) : (
                                <button
                                    onClick={() => adminActions.muteUser(user.uuid, muteDurationInput)}
                                    className="p-2 rounded-lg bg-orange-600/10 text-orange-500 hover:bg-orange-600 hover:text-white transition-all shadow-lg"
                                    title="设置禁言"
                                >
                                    <Clock className="w-4 h-4" />
                                </button>
                            )}

                            {!user.is_banned && (
                                <button
                                    onClick={() => adminActions.banUser(user.uuid, '违反社区准则', 24)}
                                    className={`p-2 rounded-lg transition-all ${!permissions.canBan
                                        ? 'opacity-20 cursor-not-allowed bg-white/5 text-white/20'
                                        : 'bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white shadow-lg'
                                        }`}
                                    disabled={!permissions.canBan}
                                    title="封禁"
                                >
                                    <Ban className="w-4 h-4" />
                                </button>
                            )}

                            {permissions.canAssignRole && (
                                <button
                                    onClick={() => adminActions.assignRole(user.uuid, user.role === ROLES.ADMIN ? ROLES.USER : ROLES.ADMIN)}
                                    className={`p-2 rounded-lg transition-all ${user.role === ROLES.ADMIN ? 'bg-indigo-600/10 text-indigo-500 hover:bg-indigo-600 hover:text-white' : 'bg-cyan-600/10 text-cyan-500 hover:bg-cyan-600 hover:text-white'} shadow-lg`}
                                    title="变更职权"
                                >
                                    <UserPlus className="w-4 h-4" />
                                </button>
                            )}
                        </>
                    )}
                    <button
                        onClick={() => onInspectUser && onInspectUser(user)}
                        className="p-2 rounded-lg bg-blue-600/10 text-blue-500 hover:bg-blue-600 hover:text-white transition-all shadow-lg"
                        title="查看详情/足迹"
                    >
                        <Eye className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {/* Mobile Layout */}
            <div className="md:hidden bg-white/5 border border-white/10 rounded-xl p-3 hover:bg-white/10 transition space-y-3">
                {/* User Info */}
                <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-bold text-white truncate">{user.username}</span>
                            <RoleBadge role={user.role || ROLES.USER} size="sm" />
                        </div>
                        <div className="text-[10px] text-white/40 truncate">{user.email || '私密'}</div>
                        {isRoot && user.ip && (
                            <div className="text-[9px] text-blue-400/60 font-mono flex items-center gap-1 mt-1">
                                <Globe className="w-2.5 h-2.5" /> {user.ip}
                            </div>
                        )}
                    </div>
                    <StatusIndicator status={status} label={statusLabel} />
                </div>

                {/* Action Buttons */}
                {user.role !== ROLES.ROOT && (
                    <div className="flex items-center gap-1.5 flex-wrap">
                        {user.is_muted ? (
                            <button
                                onClick={() => adminActions.unmuteUser(user.uuid)}
                                className="flex-1 min-w-[80px] px-3 py-1.5 rounded-lg bg-green-600/10 text-green-500 hover:bg-green-600 hover:text-white transition-all text-xs font-medium flex items-center justify-center gap-1"
                            >
                                <RefreshCw className="w-3 h-3" /> 解禁言
                            </button>
                        ) : (
                            <button
                                onClick={() => adminActions.muteUser(user.uuid, muteDurationInput)}
                                className="flex-1 min-w-[80px] px-3 py-1.5 rounded-lg bg-orange-600/10 text-orange-500 hover:bg-orange-600 hover:text-white transition-all text-xs font-medium flex items-center justify-center gap-1"
                            >
                                <Clock className="w-3 h-3" /> 禁言
                            </button>
                        )}

                        {!user.is_banned && (
                            <button
                                onClick={() => adminActions.banUser(user.uuid, '违反社区准则', 24)}
                                className={`flex-1 min-w-[80px] px-3 py-1.5 rounded-lg transition-all text-xs font-medium flex items-center justify-center gap-1 ${!permissions.canBan
                                    ? 'opacity-20 cursor-not-allowed bg-white/5 text-white/20'
                                    : 'bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white'
                                    }`}
                                disabled={!permissions.canBan}
                            >
                                <Ban className="w-3 h-3" /> 封禁
                            </button>
                        )}

                        {permissions.canAssignRole && (
                            <button
                                onClick={() => adminActions.assignRole(user.uuid, user.role === ROLES.ADMIN ? ROLES.USER : ROLES.ADMIN)}
                                className={`flex-1 min-w-[80px] px-3 py-1.5 rounded-lg transition-all text-xs font-medium flex items-center justify-center gap-1 ${user.role === ROLES.ADMIN ? 'bg-indigo-600/10 text-indigo-500 hover:bg-indigo-600 hover:text-white' : 'bg-cyan-600/10 text-cyan-500 hover:bg-cyan-600 hover:text-white'}`}
                            >
                                <UserPlus className="w-3 h-3" /> {user.role === ROLES.ADMIN ? '降级' : '升级'}
                            </button>
                        )}

                        <button
                            onClick={() => onInspectUser && onInspectUser(user)}
                            className="px-3 py-1.5 rounded-lg bg-blue-600/10 text-blue-500 hover:bg-blue-600 hover:text-white transition-all text-xs font-medium flex items-center gap-1"
                        >
                            <Eye className="w-3 h-3" /> 详情
                        </button>
                    </div>
                )}
            </div>
        </>
    );
};

export default memo(UserRow);
