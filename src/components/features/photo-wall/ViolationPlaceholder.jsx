import React from 'react';

export default function ViolationPlaceholder() {
    return (
        <svg
            width="100%"
            height="100%"
            viewBox="0 0 400 400"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            {/* 背景 */}
            <rect width="400" height="400" fill="#111" />

            {/* 警示条纹背景 */}
            <defs>
                <pattern id="warning_stripes" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                    <rect width="20" height="40" fill="#000" />
                    <rect x="20" width="20" height="40" fill="#d97706" fillOpacity="0.1" />
                </pattern>
            </defs>
            <rect width="400" height="400" fill="url(#warning_stripes)" />

            {/* 中心图标 */}
            <g transform="translate(200, 180)">
                {/* 盾牌 */}
                <path
                    d="M 0,-80 L 60,-65 L 60,0 C 60,40 30,75 0,85 C -30,75 -60,40 -60,0 L -60,-65 L 0,-80 Z"
                    fill="#111"
                    stroke="#dc2626"
                    strokeWidth="4"
                />

                {/* 感叹号 */}
                <rect x="-4" y="-45" width="8" height="40" rx="4" fill="#dc2626" />
                <circle cx="0" cy="15" r="5" fill="#dc2626" />

                {/* 封禁线条 */}
                <line x1="-30" y1="30" x2="30" y2="-30" stroke="#dc2626" strokeWidth="4" strokeLinecap="round" />
            </g>

            {/* 文字 */}
            <text
                x="200"
                y="320"
                fontSize="24"
                fontWeight="900"
                fill="#dc2626"
                textAnchor="middle"
                fontFamily="'Inter', sans-serif"
                letterSpacing="4"
            >
                内容已屏蔽
            </text>

            <text
                x="200"
                y="350"
                fontSize="12"
                fill="#ffffff33"
                textAnchor="middle"
                fontFamily="'Inter', sans-serif"
            >
                CONTENT VIOLATION DETECTED
            </text>
        </svg>
    );
}
