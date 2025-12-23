import React, { useState, useEffect } from 'react';
import { Settings, Save, Shield, AlertTriangle, Users, Ban } from 'lucide-react';
import { Button } from '../../../ui/common/Button';
import { socketEventManager } from '../../../../services/socketEventManager';

/**
 * 服务器设置管理标签页 - 仅ROOT管理员可修改
 */
const SettingsTab = ({ isRoot, adminActions }) => {
    const [maxBannedAccountsPerIp, setMaxBannedAccountsPerIp] = useState('3');
    const [profanityMaxViolations, setProfanityMaxViolations] = useState('3');
    const [profanityMuteDuration, setProfanityMuteDuration] = useState('30');
    const [photoMemoriesDuration, setPhotoMemoriesDuration] = useState('10');

    // New settings placeholders (for future or current backend features)
    const [loginMaxAttempts, setLoginMaxAttempts] = useState('5');
    const [chatMaxAttempts, setChatMaxAttempts] = useState('10');

    const [saveStatus, setSaveStatus] = useState('');
    const [loading, setLoading] = useState(true);

    // 加载设置
    useEffect(() => {
        if (isRoot) {
            socketEventManager.emit('get_server_settings', (settings) => {
                if (settings) {
                    setProfanityMaxViolations(settings.profanityMaxViolations || '3');
                    setProfanityMuteDuration(settings.profanityMuteDuration || '30');
                    setMaxBannedAccountsPerIp(settings.maxBannedAccountsPerIp || '3');
                    setPhotoMemoriesDuration(settings.photoMemoriesDuration || '10');

                    if (settings.loginMaxAttempts) setLoginMaxAttempts(settings.loginMaxAttempts);
                    if (settings.chatMaxAttempts) setChatMaxAttempts(settings.chatMaxAttempts);
                }
                setLoading(false);
            });
        } else {
            setLoading(false);
        }
    }, [isRoot]);

    const handleSaveAllSettings = () => {
        if (!isRoot) {
            setSaveStatus('⚠️ 权限不足');
            setTimeout(() => setSaveStatus(''), 2000);
            return;
        }

        socketEventManager.emit('update_server_settings', {
            profanityMaxViolations,
            profanityMuteDuration,
            maxBannedAccountsPerIp,
            loginMaxAttempts,
            chatMaxAttempts,
            photoMemoriesDuration
        });

        setSaveStatus('✓ 所有设置已保存');
        setTimeout(() => setSaveStatus(''), 2000);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="text-white/60 animate-pulse">加载设置中...</div>
            </div>
        );
    }

    if (!isRoot) {
        return (
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6">
                <div className="flex items-center gap-3 mb-2">
                    <AlertTriangle className="w-6 h-6 text-red-400" />
                    <h3 className="text-lg font-bold text-red-400">管理权限受限</h3>
                </div>
                <p className="text-white/60 text-sm">
                    服务器核心设置仅限顶级管理员（ROOT）访问和修改。请联系系统拥有者获取更高权限。
                </p>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full -m-4"> {/* Use negative margin to offset parent padding and take full control */}
            {/* 顶栏操作 - 固定在项目顶部 */}
            <div className="flex items-center justify-between bg-black/40 p-6 border-b border-white/10 backdrop-blur-xl z-20">
                <div className="flex items-center gap-4">
                    <div className="p-2 bg-blue-500/20 rounded-lg">
                        <Shield className="w-6 h-6 text-blue-400" />
                    </div>
                    <div>
                        <h3 className="text-white font-bold text-lg">服务器核心配置</h3>
                        <p className="text-[10px] text-white/40 uppercase tracking-widest font-medium">Root Access Level Only</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    {saveStatus && (
                        <span className={`text-sm font-medium ${saveStatus.includes('⚠️') ? 'text-red-400' : 'text-green-400'} animate-in fade-in slide-in-from-right-2`}>
                            {saveStatus}
                        </span>
                    )}
                    <Button
                        variant="primary"
                        onClick={handleSaveAllSettings}
                        className="flex items-center gap-2 shadow-lg shadow-blue-600/20 px-6 py-2.5 bg-blue-600 hover:bg-blue-500"
                    >
                        <Save className="w-4 h-4" />
                        保存所有更改
                    </Button>
                </div>
            </div>

            {/* 可滚动区域 */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-8 bg-black/20">
                {/* 第一部分：准入与频率控制 */}
                <section className="space-y-6">
                    <div className="flex items-center gap-3 border-l-4 border-blue-500 pl-4">
                        <Users className="w-5 h-5 text-blue-400" />
                        <h3 className="text-lg font-bold text-white uppercase tracking-tight">准入安全与频率控制</h3>
                    </div>

                    <div className="flex flex-col gap-4">
                        <div className="bg-white/5 p-5 rounded-2xl border border-white/10 hover:border-blue-500/30 transition-all group">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div className="max-w-xl">
                                    <label className="block text-sm font-bold text-white mb-1 group-hover:text-blue-300 transition-colors">
                                        单 IP 封禁关联上限
                                    </label>
                                    <p className="text-xs text-white/40 leading-relaxed">
                                        基于 IP 地址的防御机制。如果一个 IP 下已有过多封禁记录，将自动拦截该 IP 的新用户注册请求。
                                    </p>
                                </div>
                                <div className="w-full md:w-32">
                                    <input
                                        type="number"
                                        min="1"
                                        max="20"
                                        value={maxBannedAccountsPerIp}
                                        onChange={(e) => setMaxBannedAccountsPerIp(e.target.value)}
                                        className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-white text-center focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all font-mono text-lg"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="bg-white/5 p-5 rounded-2xl border border-white/10 hover:border-blue-500/30 transition-all group">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div className="max-w-xl">
                                    <label className="block text-sm font-bold text-white mb-1 group-hover:text-blue-300 transition-colors">
                                        暴力破解防御阈值
                                    </label>
                                    <p className="text-xs text-white/40 leading-relaxed">
                                        限制 15 分钟内的登录尝试次数。当错误频率超过此设定时，系统将通过防火墙临时封锁该来源。
                                    </p>
                                </div>
                                <div className="w-full md:w-32">
                                    <input
                                        type="number"
                                        min="3"
                                        max="20"
                                        value={loginMaxAttempts}
                                        onChange={(e) => setLoginMaxAttempts(e.target.value)}
                                        className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-white text-center focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all font-mono text-lg"
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="bg-white/5 p-5 rounded-2xl border border-white/10 hover:border-blue-500/30 transition-all group">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div className="max-w-xl">
                                    <label className="block text-sm font-bold text-white mb-1 group-hover:text-blue-300 transition-colors">
                                        照片记忆持续时长 (分钟)
                                    </label>
                                    <p className="text-xs text-white/40 leading-relaxed">
                                        新年仪式结束后，在大屏两侧自动循环播放往期照片的总时长。
                                    </p>
                                </div>
                                <div className="w-full md:w-32">
                                    <input
                                        type="number"
                                        min="1"
                                        max="60"
                                        value={photoMemoriesDuration}
                                        onChange={(e) => setPhotoMemoriesDuration(e.target.value)}
                                        className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-white text-center focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all font-mono text-lg"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 第二部分：内容安全与自动治理 */}
                <section className="space-y-6">
                    <div className="flex items-center gap-3 border-l-4 border-red-500 pl-4">
                        <Ban className="w-5 h-5 text-red-400" />
                        <h3 className="text-lg font-bold text-white uppercase tracking-tight">内容治理与自动防御</h3>
                    </div>

                    <div className="flex flex-col gap-4">
                        <div className="bg-white/5 p-5 rounded-2xl border border-white/10 hover:border-red-500/30 transition-all group">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div className="max-w-xl">
                                    <label className="block text-sm font-bold text-white mb-1 group-hover:text-red-300 transition-colors">
                                        禁言自动触发阈值
                                    </label>
                                    <p className="text-xs text-white/40 leading-relaxed">
                                        设置 24 小时内允许触发脏字过滤的最大次数。一旦超过，系统将根据后续设定的时长自动执行禁言。
                                    </p>
                                </div>
                                <div className="w-full md:w-32">
                                    <input
                                        type="number"
                                        min="1"
                                        max="10"
                                        value={profanityMaxViolations}
                                        onChange={(e) => setProfanityMaxViolations(e.target.value)}
                                        className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-white text-center focus:outline-none focus:ring-2 focus:ring-red-500/40 transition-all font-mono text-lg"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="bg-white/5 p-5 rounded-2xl border border-white/10 hover:border-red-500/30 transition-all group">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div className="max-w-xl">
                                    <label className="block text-sm font-bold text-white mb-1 group-hover:text-red-300 transition-colors">
                                        自动禁言执行时长 (分钟)
                                    </label>
                                    <p className="text-xs text-white/40 leading-relaxed">
                                        确定自动禁言的有效期。设置为 1440 即为禁言一天。支持管理员提前手动解除。
                                    </p>
                                </div>
                                <div className="w-full md:w-32">
                                    <input
                                        type="number"
                                        min="5"
                                        max="1440"
                                        value={profanityMuteDuration}
                                        onChange={(e) => setProfanityMuteDuration(e.target.value)}
                                        className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-white text-center focus:outline-none focus:ring-2 focus:ring-red-500/40 transition-all font-mono text-lg"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="bg-white/5 p-5 rounded-2xl border border-white/10 hover:border-red-500/30 transition-all group">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div className="max-w-xl">
                                    <label className="block text-sm font-bold text-white mb-1 group-hover:text-red-300 transition-colors">
                                        聊天消息速率上限 (30s)
                                    </label>
                                    <p className="text-xs text-white/40 leading-relaxed">
                                        限制用户在 30 秒内的最大发帖量。有效缓解刷屏和 API 资源滥用。
                                    </p>
                                </div>
                                <div className="w-full md:w-32">
                                    <input
                                        type="number"
                                        min="1"
                                        max="50"
                                        value={chatMaxAttempts}
                                        onChange={(e) => setChatMaxAttempts(e.target.value)}
                                        className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-white text-center focus:outline-none focus:ring-2 focus:ring-red-500/40 transition-all font-mono text-lg"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 操作说明 */}
                <div className="bg-yellow-500/10 border border-yellow-500/20 p-6 rounded-2xl">
                    <div className="flex items-start gap-4">
                        <AlertTriangle className="w-6 h-6 text-yellow-500 mt-1 flex-shrink-0" />
                        <div>
                            <h4 className="text-white font-bold mb-2">安全运维注意事项</h4>
                            <ul className="text-xs text-white/60 space-y-2 list-none">
                                <li className="flex gap-2">
                                    <span className="text-yellow-500">•</span>
                                    <span>更改设定后必须点击右上角的 <strong>“保存所有更改”</strong> 才能同步到后端。</span>
                                </li>
                                <li className="flex gap-2">
                                    <span className="text-yellow-500">•</span>
                                    <span>自动防御机制将根据实时数据波动进行拦截，建议在流量高峰期适当放宽阈值。</span>
                                </li>
                                <li className="flex gap-2">
                                    <span className="text-yellow-500">•</span>
                                    <span>系统对关键环境变量（如 JWT_SECRET）的保护优于此处的所有设置。</span>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SettingsTab;
