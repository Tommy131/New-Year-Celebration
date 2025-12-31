import React, { memo } from 'react';
import { Send } from 'lucide-react';
import { Button } from '../../../ui/common';
import { cn } from '../../../../utils/classNames';
import { VoiceRecorder } from './VoiceRecorder';

const MessageInput = ({
    message,
    setMessage,
    onSend,
    canSendMessage
}) => {
    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
            onSend();
        }
    };

    return (
        <div className="flex flex-col gap-2">
            <div className="flex gap-2">
                <div className="flex-1 relative">
                    <input
                        type="text"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        onKeyDown={handleKeyPress}
                        disabled={!canSendMessage}
                        placeholder={
                            !canSendMessage
                                ? "⏸️ 通讯已受限..."
                                : "想说点什么吗?"
                        }
                        className={`w-full px-3 py-2 bg-black/30 backdrop-blur-sm border-2 rounded-lg focus:outline-none text-white placeholder-white/20 text-sm transition-all ${!canSendMessage
                            ? "border-white/5 opacity-50 cursor-not-allowed"
                            : "border-white/10 focus:border-white/40"
                            }`}
                        maxLength={200}
                    />
                </div>
                <VoiceRecorder
                    onSend={onSend}
                    disabled={!canSendMessage}
                />
                <Button
                    onClick={onSend}
                    disabled={!message.trim() || !canSendMessage}
                    size="sm"
                    className={cn(
                        "flex items-center gap-1.5 px-4",
                        message.trim() && canSendMessage
                            ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg'
                            : 'bg-gray-500/30 text-white/30'
                    )}
                >
                    <Send className="w-4 h-4" />
                    <span>发送</span>
                </Button>
            </div>
            <div className="text-[10px] text-white/40 text-center">
                Ctrl/Cmd + Enter 快捷发送
            </div>
        </div>
    );
};

export default memo(MessageInput);
