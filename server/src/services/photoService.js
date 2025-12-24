import { database } from '../database.js';
import { uploadDir, getFilenameFromUrl, deletePhotoFile } from '../utils/photoUpload.js';
import { fileToBase64 } from '../utils/photoUtils.js';
import path from 'path';

/**
 * 照片墙业务逻辑服务类
 */
class PhotoService {
    /**
     * 获取所有照片并附带 Base64 数据
     * @param {string} viewerUuid 查看者的 UUID（用于统计或权限，暂未深度使用）
     */
    getPhotosWithData(viewerUuid) {
        const photos = database.getAllPhotos(viewerUuid);
        return photos.map(photo => {
            const filename = getFilenameFromUrl(photo.url);
            const filePath = path.join(uploadDir, filename);
            return {
                ...photo,
                imageData: fileToBase64(filePath)
            };
        });
    }

    /**
     * 处理新上传的照片入库
     */
    saveUploadedPhoto(user, data) {
        const { filename, url, time, thoughts, x, y, md5 } = data;

        // 兼容处理文件名
        const photoFilename = filename || (url ? getFilenameFromUrl(url) : null);
        if (!photoFilename) throw new Error('MISSING_FILENAME');

        // 1. 写入数据库
        const photo = database.createPhoto(
            user.uuid,
            user.username,
            photoFilename,
            time,
            thoughts,
            x,
            y,
            md5
        );

        // 2. 获取实时预览数据
        const filePath = path.join(uploadDir, photoFilename);
        photo.imageData = fileToBase64(filePath);

        return photo;
    }

    /**
     * 删除照片及其物理文件（基于引用计数）
     */
    deletePhoto(photoId, user, isAdmin) {
        const photo = database.getPhotoById(photoId);
        if (!photo) return null;

        // 权限校验
        if (photo.user_uuid !== user.uuid && !isAdmin) {
            throw new Error('PERMISSION_DENIED');
        }

        // 1. 数据库删除
        database.deletePhoto(photoId);

        // 2. 只有当没有其他记录引用该 URL 时，才物理删除文件
        const remainingCount = database.countPhotosByUrl(photo.url);
        if (remainingCount === 0) {
            const filename = getFilenameFromUrl(photo.url);
            deletePhotoFile(filename);
        }

        return photo;
    }

    /**
     * 标记或更新照片违规状态
     */
    setViolation(photoId, isViolated, reason) {
        database.updatePhoto(photoId, {
            is_violated: isViolated ? 1 : 0,
            violation_reason: isViolated ? reason : null
        });
        return { isViolated, reason };
    }
}

export const photoService = new PhotoService();
