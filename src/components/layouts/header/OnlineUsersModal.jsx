import React from 'react';
import { UserCircle, Globe } from 'lucide-react';
import { Modal } from '../../ui/common/Modal';
import OnlineUserRow from './OnlineUserRow';

export const OnlineUsersModal = ({ isOpen, onClose, onlineUsers = [], guestInfo = null }) => {
    // 判断是否有访客信息
    const hasGuests = guestInfo && (
        (Array.isArray(guestInfo) && guestInfo.length > 0) ||
        (typeof guestInfo === 'object' && guestInfo.count > 0)
    );

    // 判断是管理员视图还是普通用户视图
    const isAdminView = Array.isArray(guestInfo);
    const guestCount = isAdminView ? guestInfo?.length : guestInfo?.count;

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="当前在线用户"
            className="md:max-w-2xl lg:max-w-3xl transition-all duration-500"
        >
            <div className="max-h-[60vh] overflow-y-auto custom-scrollbar pr-2 mt-2 space-y-4">
                {/* 已登录用户列表 */}
                <div>
                    <div className="flex items-center gap-2 mb-3 text-sm font-bold text-white/60 uppercase tracking-wider">
                        <UserCircle className="w-4 h-4" />
                        <span>已登录用户 ({onlineUsers.length})</span>
                    </div>
                    <div className="grid gap-2">
                        {onlineUsers.length === 0 ? (
                            <div className="text-center py-4 text-white/30 italic text-sm">暂无已登录用户</div>
                        ) : (
                            onlineUsers.map((user, index) => (
                                <OnlineUserRow
                                    key={`user-${user.uuid || user.username}-${index}`}
                                    user={user}
                                />
                            ))
                        )}
                    </div>
                </div>

                {/* 访客信息 */}
                {hasGuests && (
                    <div className="border-t border-white/10 pt-4">
                        <div className="flex items-center gap-2 mb-3 text-sm font-bold text-white/60 uppercase tracking-wider">
                            <Globe className="w-4 h-4" />
                            <span>匿名访客 ({guestCount})</span>
                        </div>

                        {isAdminView ? (
                            // 管理员视图：显示IP列表
                            <div className="grid gap-2">
                                {guestInfo.map((guest, index) => (
                                    <div
                                        key={`guest-${guest.ip}-${index}`}
                                        className="bg-white/5 border border-white/10 rounded-lg p-3 flex items-center gap-3 hover:bg-white/10 transition-colors"
                                    >
                                        <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                                            <Globe className="w-5 h-5 text-blue-400/60" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-sm font-bold text-white/80">
                                                匿名用户 #{index + 1}
                                            </div>
                                            <div className="text-xs text-white/40 font-mono break-all leading-tight mt-1">
                                                IP: {guest.ip}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            // 普通用户视图：仅显示计数
                            <div className="bg-white/5 border border-white/10 rounded-lg p-4 text-center">
                                <div className="text-2xl font-bold text-white/80 mb-1">
                                    {guestCount}
                                </div>
                                <div className="text-xs text-white/50">
                                    位匿名访客正在浏览
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* 总计信息 */}
                <div className="border-t border-white/10 pt-3 text-center">
                    <div className="text-xs text-white/40">
                        总在线人数: <span className="font-bold text-white/60">{onlineUsers.length + (guestCount || 0)}</span>
                    </div>
                </div>
            </div>
        </Modal>
    );
};
