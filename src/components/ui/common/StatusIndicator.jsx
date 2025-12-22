import React from 'react';
import { getStatusIndicatorClass } from '../../../utils/classNames';

/**
 * 状态指示器组件
 * 显示用户的在线、禁言、封禁等状态
 */
export const StatusIndicator = ({ status, label, showLabel = true }) => {
    const defaultLabels = {
        online: '在线',
        offline: '离线',
        muted: '禁言中',
        banned: '已封禁',
    };

    const displayLabel = label || defaultLabels[status] || '';

    return (
        <div className={getStatusIndicatorClass(status)}>
            {/* 状态点 */}
            <div className={`w-2 h-2 rounded-full ${status === 'online' ? 'bg-green-400' :
                status === 'offline' ? 'bg-gray-400' :
                    status === 'muted' ? 'bg-orange-400 animate-pulse' :
                        'bg-red-400'
                }`} />

            {/* 文字标签 */}
            {showLabel && <span>{displayLabel}</span>}
        </div>
    );
};
