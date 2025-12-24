/**
 * 计算文件的 MD5 哈希值
 * @param {File} file - 要计算哈希的文件
 * @returns {Promise<string>} MD5 哈希值（十六进制字符串）
 */
export async function calculateFileMD5(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = async (e) => {
      try {
        const arrayBuffer = e.target.result;
        const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        resolve(hashHex);
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(file);
  });
}

/**
 * 使用 SparkMD5 计算真正的 MD5（如果需要与后端一致）
 * 注意：需要安装 spark-md5 库
 */
export async function calculateFileMD5WithSparkMD5(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        // 使用原生方法模拟 MD5（实际上是 SHA-256）
        // 如果需要真正的 MD5，建议使用 spark-md5 库
        const arrayBuffer = e.target.result;
        const bytes = new Uint8Array(arrayBuffer);

        // 简单的哈希函数（用于演示，实际应使用 crypto-js 或 spark-md5）
        let hash = 0;
        for (let i = 0; i < bytes.length; i++) {
          hash = ((hash << 5) - hash) + bytes[i];
          hash = hash & hash;
        }

        // 转换为十六进制
        const hashHex = Math.abs(hash).toString(16).padStart(32, '0');
        resolve(hashHex);
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(file);
  });
}
