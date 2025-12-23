import React from 'react';

export default function Image404Placeholder() {
    return (
        <svg
            width="100%"
            height="100%"
            viewBox="0 0 400 400"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            {/* 背景 */}
            <rect width="400" height="400" fill="#1a1a1a" />

            {/* 渐变定义 */}
            <defs>
                <linearGradient id="grad404" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style={{ stopColor: '#ef4444', stopOpacity: 0.3 }} />
                    <stop offset="100%" style={{ stopColor: '#f97316', stopOpacity: 0.3 }} />
                </linearGradient>
            </defs>

            {/* 破碎的图片图标 */}
            <g transform="translate(200, 150)">
                {/* 图片框架 */}
                <rect
                    x="-80"
                    y="-60"
                    width="160"
                    height="120"
                    rx="8"
                    stroke="url(#grad404)"
                    strokeWidth="3"
                    fill="none"
                    strokeDasharray="5,5"
                />

                {/* 破碎线条 */}
                <line x1="-80" y1="-60" x2="80" y2="60" stroke="#ef4444" strokeWidth="2" opacity="0.5" />
                <line x1="80" y1="-60" x2="-80" y2="60" stroke="#ef4444" strokeWidth="2" opacity="0.5" />

                {/* 山形图标（破碎的图片） */}
                <path
                    d="M -60,-20 L -40,-40 L -20,-20 L 0,-40 L 20,-20 L 40,-40 L 60,-20"
                    stroke="#f97316"
                    strokeWidth="2"
                    fill="none"
                    opacity="0.6"
                />

                {/* 太阳/圆点 */}
                <circle cx="40" cy="-30" r="8" fill="#fbbf24" opacity="0.5" />
            </g>

            {/* 404 文字 */}
            <text
                x="200"
                y="250"
                fontSize="48"
                fontWeight="bold"
                fill="url(#grad404)"
                textAnchor="middle"
                fontFamily="Arial, sans-serif"
            >
                404
            </text>

            {/* 提示文字 */}
            <text
                x="200"
                y="290"
                fontSize="14"
                fill="#9ca3af"
                textAnchor="middle"
                fontFamily="Arial, sans-serif"
            >
                照片加载失败
            </text>

            {/* 装饰性元素 */}
            <g opacity="0.2">
                <circle cx="50" cy="50" r="20" fill="#ef4444" />
                <circle cx="350" cy="350" r="30" fill="#f97316" />
                <circle cx="100" cy="350" r="15" fill="#fbbf24" />
                <circle cx="350" cy="80" r="25" fill="#ef4444" />
            </g>
        </svg>
    );
}
