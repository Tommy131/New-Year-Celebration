import fs from 'fs';
import path from 'path';

/**
 * 将图片文件转换为 Base64 Data URL
 * @param {string} filePath 文件绝对路径
 * @returns {string|null} Base64 字符串或 null
 */
export const fileToBase64 = (filePath) => {
    try {
        if (!fs.existsSync(filePath)) return null;

        const fileBuffer = fs.readFileSync(filePath);
        const base64Data = fileBuffer.toString('base64');
        const ext = path.extname(filePath).toLowerCase();

        const mimeTypes = {
            '.png': 'image/png',
            '.jpg': 'image/jpeg',
            '.jpeg': 'image/jpeg',
            '.gif': 'image/gif',
            '.webp': 'image/webp'
        };

        const mimeType = mimeTypes[ext] || 'image/jpeg';
        return `data:${mimeType};base64,${base64Data}`;
    } catch (error) {
        console.error('Error converting file to base64:', error);
        return null;
    }
};
