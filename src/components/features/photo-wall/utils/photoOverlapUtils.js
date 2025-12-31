/**
 * 照片覆盖检测和位置调整工具函数
 */

/**
 * 计算照片在CSS约束下的实际显示尺寸
 * 模拟CSS的 object-fit: contain 和约束条件
 * @param {number} originalWidth - 照片原始宽度
 * @param {number} originalHeight - 照片原始高度
 * @returns {Object} { width: number, height: number } 实际显示尺寸
 */
const calculateImageDisplaySize = (originalWidth, originalHeight) => {
  // CSS约束条件（来自 .polaroid img）
  const MAX_WIDTH = 250;
  const MIN_WIDTH = 150;
  const MAX_HEIGHT = 300;

  // 计算长宽比
  const aspectRatio = originalWidth / originalHeight;

  // 情况1：根据最大宽度约束计算
  let width = MAX_WIDTH;
  let height = MAX_WIDTH / aspectRatio;

  // 情况2：如果高度超出最大高度，则根据最大高度重新计算
  if (height > MAX_HEIGHT) {
    height = MAX_HEIGHT;
    width = MAX_HEIGHT * aspectRatio;
  }

  // 情况3：如果宽度小于最小宽度，调整到最小宽度
  if (width < MIN_WIDTH) {
    width = MIN_WIDTH;
    height = MIN_WIDTH / aspectRatio;
  }

  return { width, height };
};

/**
 * 获取照片的实际尺寸（考虑缩放和真实长宽比）
 * 这个函数返回整个polaroid框架的尺寸，用于边界检查
 * @param {Object} photo - 照片对象，包含 originalWidth, originalHeight, scale 等属性
 * @returns {Object} { width: number, height: number } 照片实际尺寸
 */
export const getPhotoSize = (photo) => {
  const scale = photo.scale || 1;

  // 如果有原始尺寸信息，使用真实长宽比
  if (photo.originalWidth && photo.originalHeight) {
    // 计算照片在CSS约束下的实际显示尺寸
    const displaySize = calculateImageDisplaySize(photo.originalWidth, photo.originalHeight);

    // Polaroid框架的额外空间
    const PADDING_TOP = 12;
    const PADDING_BOTTOM = 10;
    const PADDING_LEFT = 12;
    const PADDING_RIGHT = 12;
    const CAPTION_HEIGHT = 18; // 一行文字的大致高度

    // 计算总尺寸
    const totalWidth = displaySize.width + PADDING_LEFT + PADDING_RIGHT;
    const totalHeight = displaySize.height + PADDING_TOP + PADDING_BOTTOM + CAPTION_HEIGHT;

    return {
      width: totalWidth * scale,
      height: totalHeight * scale
    };
  }

  // 降级处理：如果没有原始尺寸信息，使用默认尺寸
  // 假设是4:3比例的照片，宽度会被限制在250px
  const defaultWidth = 250 + 24; // 250 + padding
  const defaultHeight = (250 / (4/3)) + 40; // (250 / 1.33) + padding + caption ≈ 228
  return {
    width: defaultWidth * scale,
    height: defaultHeight * scale
  };
};

/**
 * 获取照片图片部分的实际尺寸和位置（去除polaroid框架）
 * 用于更精确的重叠检测
 * @param {Object} photo - 照片对象
 * @returns {Object} { x, y, width, height } 照片图片部分的位置和尺寸
 */
export const getPhotoImageBounds = (photo) => {
  const scale = photo.scale || 1;

  // Polaroid框架的padding
  const PADDING_TOP = 12;
  const PADDING_LEFT = 12;

  // 如果有原始尺寸信息，使用真实长宽比
  if (photo.originalWidth && photo.originalHeight) {
    // 计算照片在CSS约束下的实际显示尺寸
    const displaySize = calculateImageDisplaySize(photo.originalWidth, photo.originalHeight);

    return {
      x: photo.x + (PADDING_LEFT * scale),
      y: photo.y + (PADDING_TOP * scale),
      width: displaySize.width * scale,
      height: displaySize.height * scale
    };
  }

  // 降级处理：假设是4:3比例的照片
  const defaultDisplayWidth = 250;
  const defaultDisplayHeight = 250 / (4/3); // ≈ 187.5

  return {
    x: photo.x + (PADDING_LEFT * scale),
    y: photo.y + (PADDING_TOP * scale),
    width: defaultDisplayWidth * scale,
    height: defaultDisplayHeight * scale
  };
};

/**
 * 计算两个矩形的重叠面积
 * @param {Object} rect1 - 矩形1 { left, right, top, bottom }
 * @param {Object} rect2 - 矩形2 { left, right, top, bottom }
 * @returns {number} 重叠面积
 */
const calculateOverlapArea = (rect1, rect2) => {
  const overlapWidth = Math.max(0, Math.min(rect1.right, rect2.right) - Math.max(rect1.left, rect2.left));
  const overlapHeight = Math.max(0, Math.min(rect1.bottom, rect2.bottom) - Math.max(rect1.top, rect2.top));
  return overlapWidth * overlapHeight;
};

/**
 * 检测两个照片是否重叠超过允许的阈值（10%）
 * 重叠检测基于照片的图片部分，而不是整个polaroid框架
 * 这样可以允许框架重叠，但照片本身保持适当间距
 * @param {Object} photo1 - 照片1
 * @param {Object} photo2 - 照片2
 * @returns {boolean} 是否重叠超过10%
 */
export const isOverlapping = (photo1, photo2) => {
  // 获取照片图片部分的边界（不包括polaroid框架）
  const bounds1 = getPhotoImageBounds(photo1);
  const bounds2 = getPhotoImageBounds(photo2);

  // 计算边界
  const rect1 = {
    left: bounds1.x,
    right: bounds1.x + bounds1.width,
    top: bounds1.y,
    bottom: bounds1.y + bounds1.height
  };

  const rect2 = {
    left: bounds2.x,
    right: bounds2.x + bounds2.width,
    top: bounds2.y,
    bottom: bounds2.y + bounds2.height
  };

  // 检测是否有重叠
  if (rect1.right < rect2.left || rect1.left > rect2.right ||
      rect1.bottom < rect2.top || rect1.top > rect2.bottom) {
    return false; // 完全不重叠
  }

  // 计算重叠面积
  const overlapArea = calculateOverlapArea(rect1, rect2);

  // 计算两个照片图片部分的面积
  const area1 = bounds1.width * bounds1.height;
  const area2 = bounds2.width * bounds2.height;

  // 取较小的面积作为基准
  const smallerArea = Math.min(area1, area2);

  // 计算重叠百分比
  const overlapPercentage = overlapArea / smallerArea;

  // 如果重叠超过10%，则认为重叠
  return overlapPercentage > 0.10;
};

/**
 * 查找不重叠的位置（螺旋式搜索）
 * @param {Object} newPhoto - 新照片对象，包含 x, y, originalWidth, originalHeight, scale 等属性
 * @param {Array} existingPhotos - 现有照片列表
 * @returns {Object} 调整后的照片位置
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
    const wallW = wall ? wall.clientWidth : 4000;
    const wallH = wall ? wall.clientHeight : 2500;

    // 获取照片的实际尺寸以进行更精确的边界检查
    const photoSize = getPhotoSize(adjustedPhoto);

    // 留出足够的边距，确保照片不会超出画布
    adjustedPhoto.x = Math.max(20, Math.min(wallW - photoSize.width - 20, adjustedPhoto.x));
    adjustedPhoto.y = Math.max(20, Math.min(wallH - photoSize.height - 20, adjustedPhoto.y));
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
