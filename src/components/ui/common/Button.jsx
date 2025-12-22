import React from 'react';
import { getButtonClass, cn } from '../../../utils/classNames';

/**
 * 通用按钮组件
 * 提供统一的按钮样式和交互
 */
export const Button = ({
    children,
    onClick,
    variant = 'primary',
    size = 'default',
    disabled = false,
    fullWidth = false,
    className = '',
    type = 'button',
    ...rest
}) => {
    const buttonClass = getButtonClass({ variant, size, disabled, fullWidth });

    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={cn(buttonClass, className)}
            {...rest}
        >
            {children}
        </button>
    );
};
