import React, { useState, useEffect, useRef } from 'react';
import { ImageSkeleton } from './ImageSkeleton';
import { fetchSecureImage } from '../../../utils/secureFetcher';

/**
 * 安全图片组件
 * 功能：
 * 1. 自动处理 JWT 认证的图片加载
 * 2. 防止右键保存 & 防止拖拽保存
 * 3. 懒加载骨架屏
 * 4. 水印叠加（可选）
 */
export const SecureImage = ({
    src,
    alt = '',
    className = '',
    onLoad,
    onError,
    style = {},
    showWatermark = false,
    watermarkText = '',
    ...props
}) => {
    const [isLoading, setIsLoading] = useState(true);
    const [hasError, setHasError] = useState(false);
    const [displaySrc, setDisplaySrc] = useState('');
    const imgRef = useRef(null);

    useEffect(() => {
        let isMounted = true;

        const loadSecureImage = async () => {
            if (!src) return;

            // 如果已经是 blob 或 data url，直接使用
            if (src.startsWith('blob:') || src.startsWith('data:')) {
                if (isMounted) {
                    setDisplaySrc(src);
                    setIsLoading(false);
                    setHasError(false);
                }
                return;
            }

            try {
                if (isMounted) setIsLoading(true);

                // 调用安全获取工具
                const secureUrl = await fetchSecureImage(src);

                if (isMounted) {
                    setDisplaySrc(secureUrl);
                    // 注意：这里先保持 isLoading，等真实 img 标签加载完再关闭
                    setHasError(false);
                }
            } catch (err) {
                if (isMounted) {
                    setHasError(true);
                    setIsLoading(false);
                }
            }
        };

        loadSecureImage();

        return () => {
            isMounted = false;
        };
    }, [src]);

    const handleLoad = (e) => {
        setIsLoading(false);
        if (onLoad) onLoad(e);
    };

    const handleError = (e) => {
        setIsLoading(false);
        setHasError(true);
        if (onError) onError(e);
    };

    // 防止右键菜单
    const handleContextMenu = (e) => {
        e.preventDefault();
        return false;
    };

    // 防止拖拽
    const handleDragStart = (e) => {
        e.preventDefault();
        return false;
    };

    if (!src || hasError) {
        return <ImageSkeleton className={className} isError={hasError} />;
    }

    return (
        <div className={`relative ${className}`} style={style}>
            {/* 加载骨架屏 */}
            {isLoading && (
                <div className="absolute inset-0 z-10">
                    <ImageSkeleton className="w-full h-full" />
                </div>
            )}

            {/* 实际图片 */}
            {displaySrc && (
                <img
                    ref={imgRef}
                    src={displaySrc}
                    alt={alt}
                    onLoad={handleLoad}
                    onError={handleError}
                    onContextMenu={handleContextMenu}
                    onDragStart={handleDragStart}
                    draggable="false"
                    className={`w-full h-full transition-opacity duration-300 ${isLoading ? 'opacity-0' : 'opacity-100'}`}
                    style={{
                        userSelect: 'none',
                        WebkitUserSelect: 'none',
                        MozUserSelect: 'none',
                        msUserSelect: 'none',
                        WebkitUserDrag: 'none',
                        pointerEvents: isLoading ? 'none' : 'auto'
                    }}
                    {...props}
                />
            )}

            {/* 透明防护层 */}
            <div
                className="absolute inset-0 pointer-events-none"
                style={{
                    userSelect: 'none',
                    WebkitTouchCallout: 'none'
                }}
            />

            {/* 可选水印 */}
            {showWatermark && watermarkText && !isLoading && (
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                    <div
                        className="text-white/20 text-4xl font-bold transform rotate-[-45deg] select-none"
                        style={{
                            textShadow: '2px 2px 4px rgba(0,0,0,0.3)',
                            userSelect: 'none'
                        }}
                    >
                        {watermarkText}
                    </div>
                </div>
            )}
        </div>
    );
};

