/**
 * 照片覆盖检测和位置调整工具函数
 */

/**
 * 获取照片的实际尺寸（考虑缩放）
 */
export const getPhotoSize = (photo) => {
  const baseWidth = 200; // 基础宽度
  const baseHeight = 250; // 基础高度（包括polaroid底部）
  const scale = photo.scale || 1;
  return {
    width: baseWidth * scale,
    height: baseHeight * scale
  };
};

/**
 * 检测两个照片是否重叠
 */
export const isOverlapping = (photo1, photo2) => {
  const size1 = getPhotoSize(photo1);
  const size2 = getPhotoSize(photo2);

  // 计算边界
  const left1 = photo1.x;
  const right1 = photo1.x + size1.width;
  const top1 = photo1.y;
  const bottom1 = photo1.y + size1.height;

  const left2 = photo2.x;
  const right2 = photo2.x + size2.width;
  const top2 = photo2.y;
  const bottom2 = photo2.y + size2.height;

  // 检测重叠
  return !(right1 < left2 || left1 > right2 || bottom1 < top2 || top1 > bottom2);
};

/**
 * 查找不重叠的位置（螺旋式搜索）
 */
export const findNonOverlappingPosition = (newPhoto, existingPhotos) => {
  let adjustedPhoto = { ...newPhoto };
  let attempts = 0;
  const maxAttempts = 50;

  while (attempts < maxAttempts) {
    let hasOverlap = false;

    for (const existingPhoto of existingPhotos) {
      if (isOverlapping(adjustedPhoto, existingPhoto)) {
        hasOverlap = true;
        break;
      }
    }

    if (!hasOverlap) {
      return adjustedPhoto;
    }

    // 尝试新位置：螺旋式向外扩展
    attempts++;
    const angle = (attempts * 137.5) * (Math.PI / 180); // 黄金角度
    const radius = attempts * 30;
    adjustedPhoto.x = newPhoto.x + Math.cos(angle) * radius;
    adjustedPhoto.y = newPhoto.y + Math.sin(angle) * radius;

    // 确保在画布范围内
    const wall = document.querySelector('.photo-wall');
    const wallW = wall ? wall.clientWidth : window.innerWidth;
    const wallH = wall ? wall.clientHeight : window.innerHeight;

    adjustedPhoto.x = Math.max(20, Math.min(wallW - 250, adjustedPhoto.x));
    adjustedPhoto.y = Math.max(20, Math.min(wallH - 350, adjustedPhoto.y));
  }

  return adjustedPhoto;
};

/**
 * 检查照片更新是否会导致覆盖，并返回需要移动的照片
 */
export const checkAndResolveOverlap = (updatedPhoto, allPhotos) => {
  const otherPhotos = allPhotos.filter(photo => photo.id !== updatedPhoto.id);
  const photosToMove = [];

  for (const otherPhoto of otherPhotos) {
    if (isOverlapping(updatedPhoto, otherPhoto)) {
      // 找到被覆盖照片的新位置
      const movedPhoto = findNonOverlappingPosition(
        otherPhoto,
        allPhotos.filter(p => p.id !== otherPhoto.id)
      );
      photosToMove.push({ id: otherPhoto.id, newPosition: movedPhoto });
    }
  }

  return photosToMove;
};
