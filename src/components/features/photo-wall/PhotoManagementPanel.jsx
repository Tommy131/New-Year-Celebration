import React, { useState, useMemo } from 'react';
import { X, Search, Trash2, ShieldAlert, Eye, User, Calendar, CheckCircle2 } from 'lucide-react';
import ConfirmModal from '../../ui/common/ConfirmModal';

export default function PhotoManagementPanel({
    isOpen,
    onClose,
    photos,
    currentUserId,
    isAdmin,
    onDelete,
    onViolate,
    onViewPhoto,
    highlightedPhotoId,
    setHighlightedPhotoId
}) {
    const [searchTerm, setSearchTerm] = useState('');
    const [filterMode, setFilterMode] = useState('all'); // all, mine, violated
    const [selectedIds, setSelectedIds] = useState(new Set());
    const [localConfirmModal, setLocalConfirmModal] = useState({
        isOpen: false,
        title: '',
        message: '',
        onConfirm: null
    });

    const filteredPhotos = useMemo(() => {
        return photos.filter(photo => {
            // 基础权限过滤：普通用户在管理栏只能看到自己的照片
            if (!isAdmin && photo.userId !== currentUserId) return false;

            // 搜索过滤
            const matchesSearch =
                photo.userId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (photo.thoughts && photo.thoughts.toLowerCase().includes(searchTerm.toLowerCase()));

            // 模式过滤 (仅管理员有权切换模式)
            if (isAdmin) {
                if (filterMode === 'mine') return matchesSearch && photo.userId === currentUserId;
                if (filterMode === 'violated') return matchesSearch && photo.isViolated;
            }

            return matchesSearch;
        }).sort((a, b) => b.id - a.id); // 最新优先
    }, [photos, searchTerm, filterMode, currentUserId, isAdmin]);

    // Cleanup selection when filtered photos change
    React.useEffect(() => {
        const filteredIds = new Set(filteredPhotos.map(p => p.id));
        setSelectedIds(prev => {
            const next = new Set();
            prev.forEach(id => {
                if (filteredIds.has(id)) next.add(id);
            });
            return next;
        });
    }, [filteredPhotos]);

    const handleToggleSelect = (id, e) => {
        e.stopPropagation();
        setSelectedIds(prev => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    const handleSelectAll = () => {
        if (selectedIds.size === filteredPhotos.length) {
            setSelectedIds(new Set());
        } else {
            setSelectedIds(new Set(filteredPhotos.map(p => p.id)));
        }
    };

    const handleBatchDelete = () => {
        if (selectedIds.size === 0) return;

        const idsToDelete = Array.from(selectedIds);
        const photosToDelete = idsToDelete.map(id => photos.find(p => p.id === id)).filter(Boolean);

        // Directly call onDelete with the array, PhotoWall will handle the combined confirmation/reason modal
        onDelete(photosToDelete);
        setSelectedIds(new Set());
    };

    const handleSingleDelete = (e, photo) => {
        e.stopPropagation();
        setLocalConfirmModal({
            isOpen: true,
            title: '删除照片确认',
            message: '确定要彻底删除这张照片吗？此操作无法撤销。',
            onConfirm: () => onDelete(photo.id)
        });
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-y-0 right-0 z-[10001] w-full sm:w-[400px] bg-black/95 backdrop-blur-2xl border-l border-white/10 shadow-2xl flex flex-col animate-slide-in-right">
            {/* Header */}
            <div className="p-6 border-b border-white/10 flex items-center justify-between">
                <div>
                    <h3 className="text-xl font-black text-white flex items-center gap-2">
                        <Eye className="text-red-500" size={24} />
                        照片管理箱
                    </h3>
                    <p className="text-white/40 text-xs mt-1">
                        {isAdmin ? "所有已上传的照片" : "您上传的照片"}
                    </p>
                </div>
                <button
                    onClick={onClose}
                    className="p-2 rounded-full hover:bg-white/10 text-white/60 transition-colors"
                >
                    <X size={24} />
                </button>
            </div>

            {/* Controls */}
            <div className="p-4 space-y-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" size={18} />
                    <input
                        type="text"
                        placeholder="搜索上传者或描述..."
                        className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white text-sm focus:outline-none focus:border-red-500/50"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="flex items-center justify-between">
                    {isAdmin && (
                        <div className="flex gap-2 flex-1 mr-4">
                            <button
                                onClick={() => setFilterMode('all')}
                                className={`flex-1 px-3 py-2 rounded-lg text-xs font-bold transition-all ${filterMode === 'all' ? 'bg-red-500 text-white shadow-lg shadow-red-500/20' : 'bg-white/5 text-white/60 hover:bg-white/10'}`}
                            >
                                全部
                            </button>
                            <button
                                onClick={() => setFilterMode('mine')}
                                className={`flex-1 px-3 py-2 rounded-lg text-xs font-bold transition-all ${filterMode === 'mine' ? 'bg-red-500 text-white shadow-lg shadow-red-500/20' : 'bg-white/5 text-white/60 hover:bg-white/10'}`}
                            >
                                我的
                            </button>
                            <button
                                onClick={() => setFilterMode('violated')}
                                className={`flex-1 px-3 py-2 rounded-lg text-xs font-bold transition-all ${filterMode === 'violated' ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20' : 'bg-white/5 text-white/60 hover:bg-white/10'}`}
                            >
                                违规
                            </button>
                        </div>
                    )}

                    <button
                        onClick={handleSelectAll}
                        className="text-xs font-bold text-red-400 hover:text-red-300 transition-colors shrink-0"
                    >
                        {selectedIds.size === filteredPhotos.length ? "取消全选" : "全选当前"}
                    </button>
                </div>
            </div>

            {/* Selection Bar (Floating) */}
            {selectedIds.size > 0 && (
                <div className="px-4 py-3 bg-red-500/10 border-y border-red-500/20 flex items-center justify-between animate-in slide-in-from-top duration-300">
                    <span className="text-xs font-black text-red-400">已选中 {selectedIds.size} 张照片</span>
                    <button
                        onClick={handleBatchDelete}
                        className="flex items-center gap-2 px-4 py-1.5 rounded-lg bg-red-500 text-white text-xs font-black shadow-lg shadow-red-500/20 hover:bg-red-600 transition-all active:scale-95"
                    >
                        <Trash2 size={14} />
                        批量删除
                    </button>
                </div>
            )}

            {/* List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                {filteredPhotos.length === 0 ? (
                    <div className="h-40 flex flex-col items-center justify-center text-white/20 border-2 border-dashed border-white/5 rounded-2xl">
                        <span className="text-4xl mb-2">📸</span>
                        <p className="text-sm">没有找到匹配的照片</p>
                    </div>
                ) : (
                    filteredPhotos.map(photo => (
                        <div
                            key={photo.id}
                            className={`group relative bg-white/5 border rounded-xl overflow-hidden transition-all hover:bg-white/10 ${highlightedPhotoId === photo.id ? 'border-red-500 shadow-lg shadow-red-500/20' : 'border-white/10'} ${selectedIds.has(photo.id) ? 'ring-2 ring-red-500 ring-offset-2 ring-offset-black bg-white/15' : ''}`}
                            onMouseEnter={() => setHighlightedPhotoId(photo.id)}
                            onMouseLeave={() => setHighlightedPhotoId(null)}
                            onClick={(e) => handleToggleSelect(photo.id, e)}
                        >
                            <div className="flex gap-3 p-3">
                                {/* Checkbox Overlay/Indicator */}
                                <div className={`absolute top-2 left-2 z-10 w-5 h-5 rounded border-2 transition-all flex items-center justify-center ${selectedIds.has(photo.id) ? 'bg-red-500 border-red-500' : 'border-white/20 bg-black/40 opacity-0 group-hover:opacity-100'}`}>
                                    {selectedIds.has(photo.id) && <CheckCircle2 size={12} className="text-white" />}
                                </div>

                                {/* Thumbnail */}
                                <div
                                    className="w-20 h-20 rounded-lg bg-gray-900 shrink-0 overflow-hidden cursor-pointer relative"
                                    onClick={(e) => { e.stopPropagation(); onViewPhoto(photo); }}
                                >
                                    {photo.imageData ? (
                                        <img
                                            src={photo.imageData}
                                            alt=""
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-gray-800">
                                            <div className="w-6 h-6 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
                                        </div>
                                    )}
                                    {photo.isViolated && (
                                        <div className="absolute inset-0 bg-red-500/40 flex items-center justify-center">
                                            <ShieldAlert size={20} className="text-white" />
                                        </div>
                                    )}
                                </div>

                                {/* Info */}
                                <div className="flex-1 min-w-0 flex flex-col justify-center">
                                    <div className="flex items-center gap-2 mb-1">
                                        <User size={12} className="text-red-400" />
                                        <span className="text-sm font-bold text-white truncate">{photo.userId}</span>
                                        {photo.userId === currentUserId && (
                                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-400 font-bold border border-blue-500/30">本人</span>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-2 text-[10px] text-white/40 mb-2">
                                        <Calendar size={10} />
                                        <span>{photo.createdAt ? new Date(photo.createdAt).toLocaleDateString() : '未知'}</span>
                                    </div>
                                    <p className="text-xs text-white/60 line-clamp-2 italic">
                                        "{photo.thoughts || "无描述"}"
                                    </p>
                                </div>

                                {/* Actions */}
                                <div className="flex flex-col gap-2">
                                    {(isAdmin || photo.userId === currentUserId) && (
                                        <button
                                            onClick={(e) => handleSingleDelete(e, photo)}
                                            className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-all"
                                            title="删除"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    )}
                                    {isAdmin && (
                                        <button
                                            onClick={(e) => { e.stopPropagation(); onViolate(photo); }}
                                            className={`p-2 rounded-lg transition-all ${photo.isViolated ? 'bg-green-500/10 text-green-400 hover:bg-green-500 hover:text-white' : 'bg-orange-500/10 text-orange-400 hover:bg-orange-500 hover:text-white'}`}
                                            title={photo.isViolated ? "通过审核" : "标记违规"}
                                        >
                                            {photo.isViolated ? <CheckCircle2 size={16} /> : <ShieldAlert size={16} />}
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Confirm Modal */}
            <ConfirmModal
                isOpen={localConfirmModal.isOpen}
                onClose={() => setLocalConfirmModal(prev => ({ ...prev, isOpen: false }))}
                onConfirm={localConfirmModal.onConfirm}
                title={localConfirmModal.title}
                message={localConfirmModal.message}
                type="error"
            />
        </div>
    );
}
