import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, Loader2 } from 'lucide-react';
import { useAuth } from '../../../../contexts/AuthContext';
import './voice.css';

export const VoiceRecorder = ({ onSend, disabled }) => {
    const [isRecording, setIsRecording] = useState(false);
    const [duration, setDuration] = useState(0);
    const [isUploading, setIsUploading] = useState(false);
    const { setNotification } = useAuth();
    const mediaRecorderRef = useRef(null);
    const chunksRef = useRef([]);
    const timerRef = useRef(null);
    const streamRef = useRef(null);

    useEffect(() => {
        return () => {
            // 清理资源
            if (timerRef.current) {
                clearInterval(timerRef.current);
            }
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
            }
        };
    }, []);

    const startRecording = async () => {
        // 检查是否支持录音
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            const isSecureContext = window.isSecureContext;
            if (!isSecureContext) {
                setNotification({
                    title: '环境限制',
                    message: '录音功能需要安全上下文 (HTTPS 或 localhost)。\n当前处于非安全环境，无法使用录音功能。',
                    type: 'error'
                });
            } else {
                setNotification({
                    title: '设备不支持',
                    message: '您的浏览器不支持录音功能，或访问被禁止（请检查麦克风权限）。',
                    type: 'error'
                });
            }
            return;
        }

        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    echoCancellation: true,
                    noiseSuppression: true,
                    sampleRate: 44100
                }
            });

            streamRef.current = stream;

            // 使用webm格式，兼容性好
            const mimeType = MediaRecorder.isTypeSupported('audio/webm')
                ? 'audio/webm'
                : 'audio/ogg';

            const mediaRecorder = new MediaRecorder(stream, { mimeType });

            mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) {
                    chunksRef.current.push(e.data);
                }
            };

            const startTime = Date.now();

            mediaRecorder.onstop = async () => {
                const endTime = Date.now();
                const diff = endTime - startTime;

                // 长度检查：小于 1 秒不发送
                if (diff < 1000) {
                    setNotification({
                        title: '语音失败',
                        message: '说话时间太短，请再多说一点吧',
                        type: 'warning'
                    });
                    // 停止所有音轨并重置状态
                    if (streamRef.current) {
                        streamRef.current.getTracks().forEach(track => track.stop());
                        streamRef.current = null;
                    }
                    chunksRef.current = [];
                    setDuration(0);
                    return;
                }

                const actualDuration = Math.round(diff / 1000);
                const blob = new Blob(chunksRef.current, { type: mimeType });
                chunksRef.current = [];

                // 检查文件大小（1MB限制）
                if (blob.size > 1024 * 1024) {
                    setNotification({
                        title: '文件过大',
                        message: '语音文件超过限制 (1MB)，请控制在 60 秒以内',
                        type: 'error'
                    });
                    if (streamRef.current) {
                        streamRef.current.getTracks().forEach(track => track.stop());
                        streamRef.current = null;
                    }
                    return;
                }

                // 上传语音文件
                await handleUpload(blob, actualDuration);

                // 停止所有音轨
                if (streamRef.current) {
                    streamRef.current.getTracks().forEach(track => track.stop());
                    streamRef.current = null;
                }
            };

            mediaRecorderRef.current = mediaRecorder;
            mediaRecorder.start();
            setIsRecording(true);

            // 开始计时显示
            timerRef.current = setInterval(() => {
                const elapsed = Math.floor((Date.now() - startTime) / 1000);
                setDuration(elapsed);

                // 最大60秒自动停止
                if (elapsed >= 60) {
                    stopRecording();
                }
            }, 100);

        } catch (error) {
            console.error('录音失败:', error);
            if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
                setNotification({
                    title: '权限被拒绝',
                    message: '请在浏览器地址栏左侧开启麦克风权限，以使用语音功能',
                    type: 'warning'
                });
            } else if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') {
                setNotification({
                    title: '设备未找到',
                    message: '未检测到可用的麦克风设备，请检查设备连接',
                    type: 'error'
                });
            } else {
                setNotification({
                    title: '系统错误',
                    message: `录音启动失败: ${error.message || '未知错误'}`,
                    type: 'error'
                });
            }

            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
                streamRef.current = null;
            }
            setIsRecording(false);
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            if (timerRef.current) {
                clearInterval(timerRef.current);
                timerRef.current = null;
            }
            mediaRecorderRef.current.stop();
            setIsRecording(false);
        }
    };

    const handleUpload = async (blob, recordedDuration) => {
        setIsUploading(true);

        try {
            const formData = new FormData();
            const filename = `voice_${Date.now()}.webm`;
            formData.append('voice', blob, filename);

            // 获取CSRF Token
            const csrfResponse = await fetch('/api/csrf-token', {
                credentials: 'include'
            });
            const csrfData = await csrfResponse.json();

            // 上传文件
            const token = localStorage.getItem('token');
            const response = await fetch('/api/upload-voice', {
                method: 'POST',
                body: formData,
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'X-CSRF-Token': csrfData.csrfToken
                },
                credentials: 'include'
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || '上传失败');
            }

            const data = await response.json();

            if (data.success) {
                // 调用父组件的发送方法
                onSend({
                    filePath: data.filePath,
                    duration: recordedDuration,
                    fileSize: data.fileSize
                });
                setDuration(0);
            } else {
                throw new Error('上传失败');
            }
        } catch (error) {
            console.error('上传失败:', error);
            setNotification({
                title: '上传失败',
                message: error.message || '语音上传由于网络或服务器原因失败，请重试',
                type: 'error'
            });
        } finally {
            setIsUploading(false);
        }
    };

    const formatDuration = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    if (isUploading) {
        return (
            <div className="voice-recorder uploading">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span className="text-xs ml-2">上传中...</span>
            </div>
        );
    }

    if (!isRecording) {
        return (
            <button
                onClick={startRecording}
                disabled={disabled}
                className="voice-recorder-button"
                title="按住录音"
                aria-label="录制语音消息"
            >
                <Mic className="w-5 h-5" />
            </button>
        );
    }

    return (
        <div className="voice-recorder recording">
            <div className="recording-indicator">
                <span className="recording-dot"></span>
                <span className="duration">{formatDuration(duration)}</span>
            </div>
            <button
                onClick={stopRecording}
                className="stop-button"
                title="停止录音"
                aria-label="停止录音"
            >
                <Square className="w-5 h-5" />
            </button>
        </div>
    );
};
