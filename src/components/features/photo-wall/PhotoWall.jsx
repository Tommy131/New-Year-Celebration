import React, { useState, useEffect } from "react";
import UploadPanel from "./UploadPanel";
import PhotoItem from "./PhotoItem";
import PhotoViewerModal from "./PhotoViewerModal";
import { useAuth } from "../../../contexts/AuthContext";
import { useSound } from "../../../hooks/useSound";
import "./photoWall.css";

export default function PhotoWall() {
    const { username: currentUserId } = useAuth();
    const { playCamera } = useSound();
    const [photos, setPhotos] = useState(() => {
        // Try to load initial photos from localStorage for persistence in this demo
        const saved = localStorage.getItem('celebration_photos');
        return saved ? JSON.parse(saved) : [];
    });
    const [activePhoto, setActivePhoto] = useState(null);
    const [isUploadOpen, setIsUploadOpen] = useState(false);
    const [hasActiveModal, setHasActiveModal] = useState(false); // 跟踪是否有活动的模态框

    // Save to localStorage whenever photos change
    useEffect(() => {
        localStorage.setItem('celebration_photos', JSON.stringify(photos));
    }, [photos]);

    const addPhoto = (photo) => {
        setPhotos(prev => [...prev, photo]);
        playCamera(); // 播放相机快门音效
    };

    const updatePhoto = (id, updater) => {
        setPhotos(prev => prev.map(p => p.id === id ? { ...p, ...updater } : p));
        // If the active photo is being updated, update it too
        if (activePhoto && activePhoto.id === id) {
            setActivePhoto(prev => ({ ...prev, ...updater }));
        }
    };

    const deletePhoto = (id) => {
        setPhotos(prev => prev.filter(p => p.id !== id));
    };

    const handleWallClick = (e) => {
        // 只有点击photo-wall本身（空白处）且没有活动模态框时才打开上传面板
        if (e.target.classList.contains('photo-wall') && !hasActiveModal) {
            setIsUploadOpen(true);
        }
    };

    return (
        <div className="photo-wall-container">
            <div className="absolute top-8 left-8 z-20 pointer-events-none">
                <h2 className="text-3xl font-black text-white flex items-center gap-3">
                    <span className="text-red-500">📸</span>
                    跨年时光墙
                </h2>
                <p className="text-white/40 text-sm mt-1">点击空白处上传照片，记录跨年瞬间</p>
            </div>

            <UploadPanel
                onUpload={addPhoto}
                currentUserId={currentUserId}
                isOpen={isUploadOpen}
                onOpenChange={setIsUploadOpen}
            />

            <div className="photo-wall" onClick={handleWallClick}>
                {photos.length === 0 && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                        <div className="text-8xl mb-4 opacity-10 grayscale">🖼️</div>
                        <p className="text-white/20 text-lg font-medium">时光墙还是空的，点击空白处上传第一张照片吧</p>
                    </div>
                )}

                {photos.map(photo => (
                    <PhotoItem
                        key={photo.id}
                        photo={photo}
                        isOwner={photo.userId === currentUserId}
                        onUpdate={updatePhoto}
                        onDelete={deletePhoto}
                        onView={() => setActivePhoto(photo)}
                        onModalChange={setHasActiveModal}
                    />
                ))}
            </div>

            {activePhoto && (
                <PhotoViewerModal
                    photo={activePhoto}
                    onClose={() => setActivePhoto(null)}
                />
            )}
        </div>
    );
}
