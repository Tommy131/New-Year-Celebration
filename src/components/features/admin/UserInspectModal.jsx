import React, { useMemo, useState } from 'react';
import { X, User, MessageSquare, Image as ImageIcon, Shield, Clock, Ban, RefreshCw, ExternalLink, ShieldAlert, Trash2 } from 'lucide-react';
import { RoleBadge, StatusIndicator, ConfirmModal } from '../../ui/common';
import { ROLES } from '../../../utils/constants';

export const UserInspectModal = ({
    user,
    allPhotos = [],
    allMessages = [],
    adminActions,
    onClose,
    onViewPhoto // Callback to focus on a specific photo
}) => {
    const [activeTab, setActiveTab] = useState('photos'); // photos, comments, chat
    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        title: '',
        message: '',
        onConfirm: null
    });

    // Calculate user statistics
    const stats = useMemo(() => {
        const userPhotos = allPhotos.filter(p => p.userId === user.username);
        const userComments = allPhotos.flatMap(p =>
            (p.comments || []).filter(c => c.userUuid === user.uuid || c.username === user.username)
                .map(c => ({ ...c, photoId: p.id, photoImageData: p.imageData }))
        );
        const userMessages = allMessages.filter(m => m.userUuid === user.uuid || m.user === user.username);

        return {
            photos: userPhotos,
            comments: userComments,
            messages: userMessages
        };
    }, [user, allPhotos, allMessages]);

    const status = user.is_banned ? 'banned' : user.is_muted ? 'muted' : 'online';
    const statusLabel = user.is_banned ? '已封禁' : user.is_muted ? '禁言中' : '在线';

    const handleConfirm = (title, message, onConfirm) => {
        setConfirmModal({
            isOpen: true,
            title,
            message,
            onConfirm
        });
    };

    if (!user) return null;

    return (
        <div className="fixed inset-0 z-[10015] bg-black/80 backdrop-blur-xl flex items-center justify-center p-4">
            <div className="bg-gray-900 border border-white/20 rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="p-6 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-black/40 to-transparent">
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center text-white text-2xl font-black shadow-xl">
                            {user.username.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h2 className="text-2xl font-black text-white">{user.username}</h2>
                                <RoleBadge role={user.role} />
                            </div>
                            <div className="flex items-center gap-3 mt-1.5">
                                <span className="text-xs font-mono text-white/30 truncate max-w-[150px]">{user.uuid}</span>
                                <StatusIndicator status={status} label={statusLabel} />
                            </div>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-3 hover:bg-white/10 rounded-full text-white/40 hover:text-white transition-all">
                        <X size={24} />
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex px-6 border-b border-white/5 bg-black/20">
                    {[
                        { id: 'photos', label: '照片作品', icon: ImageIcon, count: stats.photos.length },
                        { id: 'comments', label: '评论足迹', icon: MessageSquare, count: stats.comments.length },
                        { id: 'chat', label: '聊天发言', icon: MessageSquare, count: stats.messages.length },
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`px-6 py-4 text-sm font-bold flex items-center gap-2 transition-all border-b-2 ${activeTab === tab.id
                                ? 'text-red-500 border-red-500 bg-red-500/5'
                                : 'text-white/40 border-transparent hover:text-white/60'
                                }`}
                        >
                            <tab.icon size={16} />
                            {tab.label}
                            <span className={`px-1.5 py-0.5 rounded-md text-[10px] ${activeTab === tab.id ? 'bg-red-500/20 text-red-400' : 'bg-white/5 text-white/20'}`}>
                                {tab.count}
                            </span>
                        </button>
                    ))}
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6 custom-scrollbar bg-black/20">
                    {activeTab === 'photos' && (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                            {stats.photos.length > 0 ? stats.photos.map(photo => (
                                <div
                                    key={photo.id}
                                    className="group relative aspect-square rounded-xl overflow-hidden bg-white/5 border border-white/10 hover:border-red-500/50 transition-all cursor-pointer"
                                    onClick={() => onViewPhoto && onViewPhoto(photo)}
                                >
                                    {photo.imageData ? (
                                        <img src={photo.imageData} alt="" className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-gray-800">
                                            <div className="w-6 h-6 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
                                        </div>
                                    )}
                                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-2 text-center">
                                        <p className="text-[10px] text-white/90 line-clamp-2 italic mb-2">"{photo.thoughts || '无描述'}"</p>
                                        <ExternalLink size={14} className="text-red-400" />
                                    </div>
                                    {photo.isViolated && (
                                        <div className="absolute top-2 right-2 bg-red-500 p-1 rounded-md shadow-lg">
                                            <Ban size={10} className="text-white" />
                                        </div>
                                    )}
                                    <div className="absolute bottom-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={(e) => { e.stopPropagation(); adminActions.violatePhoto(photo.id, !photo.isViolated, '快速管理隐藏'); }}
                                            className="p-1.5 bg-orange-500 rounded-lg text-white hover:bg-orange-600 transition-colors"
                                            title={photo.isViolated ? "解除违规" : "标记违规"}
                                        >
                                            <ShieldAlert size={12} />
                                        </button>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleConfirm(
                                                    '确认删除照片',
                                                    '确定要从时光墙删除这张照片吗？此操作无法撤销。',
                                                    () => adminActions.deletePhoto(photo.id, photo.url, '管理删除')
                                                );
                                            }}
                                            className="p-1.5 bg-red-600 rounded-lg text-white hover:bg-red-700 transition-colors"
                                            title="彻底删除"
                                        >
                                            <Trash2 size={12} />
                                        </button>
                                    </div>
                                </div>
                            )) : (
                                <div className="col-span-full py-20 text-center text-white/20 italic">
                                    此用户尚未发布任何时光照片
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'comments' && (
                        <div className="space-y-3">
                            {stats.comments.length > 0 ? stats.comments.map((comment, idx) => (
                                <div key={idx} className="bg-white/5 border border-white/10 rounded-2xl p-4 flex gap-4 hover:bg-white/10 transition-all">
                                    <div
                                        className="w-16 h-16 rounded-lg bg-gray-900 overflow-hidden shrink-0 border border-white/10 cursor-pointer"
                                        onClick={() => onViewPhoto && onViewPhoto({ id: comment.photoId })}
                                    >
                                        {comment.photoImageData ? (
                                            <img src={comment.photoImageData} alt="" className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center bg-gray-800">
                                                <div className="w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="text-[10px] text-white/30">{new Date(comment.createdAt).toLocaleString()}</span>
                                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-white/60">Photo #{comment.photoId}</span>
                                        </div>
                                        <p className="text-white/80 text-sm leading-relaxed">{comment.text}</p>
                                    </div>
                                    <button
                                        onClick={() => {
                                            handleConfirm(
                                                '删除评论确认',
                                                '确定要删除这条评论吗？此操作无法撤销。',
                                                () => adminActions.deleteComment(comment.photoId, comment.id)
                                            );
                                        }}
                                        className="self-center p-2 rounded-xl bg-white/5 text-white/20 hover:text-red-400 hover:bg-red-400/10 transition-all"
                                        title="删除评论"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            )) : (
                                <div className="py-20 text-center text-white/20 italic">
                                    此用户尚未发表过任何评论
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'chat' && (
                        <div className="space-y-2">
                            {stats.messages.length > 0 ? stats.messages.map((msg, idx) => (
                                <div key={idx} className="bg-white/5 border border-white/10 rounded-xl p-3 flex flex-col gap-1">
                                    <div className="flex items-center justify-between">
                                        <div className="flex-1 min-w-0 pr-4">
                                            <div className="flex items-center justify-between mb-1">
                                                <span className="text-[10px] text-white/30">{new Date(msg.time).toLocaleString()}</span>
                                                <span className="text-[9px] text-white/20 font-mono italic">{msg.timezone}</span>
                                            </div>
                                            <p className="text-white/90 text-sm">{msg.text}</p>
                                        </div>
                                        <button
                                            onClick={() => {
                                                handleConfirm(
                                                    '撤回消息确认',
                                                    '确定要撤回这条聊天消息吗？此操作无法撤销。',
                                                    () => adminActions.deleteMessage(msg.id)
                                                );
                                            }}
                                            className="p-2 rounded-lg bg-white/5 text-white/20 hover:text-red-400 hover:bg-red-400/10 transition-all"
                                            title="删除消息"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                </div>
                            )) : (
                                <div className="py-20 text-center text-white/20 italic">
                                    此用户在聊天室非常安静...
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Footer Actions */}
                <div className="p-6 border-t border-white/10 bg-black/40 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Shield size={18} className="text-red-500" />
                        <span className="text-sm font-bold text-white/60">快速管理</span>
                    </div>
                    <div className="flex gap-3">
                        {user.is_muted ? (
                            <button
                                onClick={() => adminActions.unmuteUser(user.uuid)}
                                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-green-500/20 text-green-400 hover:bg-green-500 hover:text-white transition-all font-bold text-sm"
                            >
                                <RefreshCw size={16} /> 解除禁言
                            </button>
                        ) : (
                            <button
                                onClick={() => adminActions.muteUser(user.uuid, 24)}
                                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-500/20 text-orange-400 hover:bg-orange-500 hover:text-white transition-all font-bold text-sm"
                            >
                                <Clock size={16} /> 禁言24h
                            </button>
                        )}
                        {!user.is_banned && (
                            <button
                                onClick={() => adminActions.banUser(user.uuid, '不当内容或违规行为', 168)}
                                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white transition-all font-bold text-sm"
                            >
                                <Ban size={16} /> 封禁一周
                            </button>
                        )}
                        <button
                            onClick={() => adminActions.assignRole(user.uuid, user.role === ROLES.ADMIN ? ROLES.USER : ROLES.ADMIN)}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 text-white/60 hover:bg-white hover:text-black transition-all font-bold text-sm"
                        >
                            <Shield size={16} /> 切换管理权限
                        </button>
                    </div>
                </div>
            </div>

            <ConfirmModal
                isOpen={confirmModal.isOpen}
                onClose={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
                onConfirm={confirmModal.onConfirm}
                title={confirmModal.title}
                message={confirmModal.message}
                type="error"
            />
        </div>
    );
};
