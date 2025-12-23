import React, { useState, useEffect } from 'react';
import { Settings, Save, Shield, AlertTriangle } from 'lucide-react';
import { Button } from '../../../ui/common/Button';
import { socketEventManager } from '../../../../services/socketEventManager';

/**
 * 服务器设置管理标签页 - 仅ROOT管理员可修改
 */
const SettingsTab = ({ isRoot, adminActions }) => {
    const [maxBannedAccountsPerIp, setMaxBannedAccountsPerIp] = useState('3');
    const [profanityMaxViolations, setProfanityMaxViolations] = useState('3');
    const [profanityMuteDuration, setProfanityMuteDuration] = useState('30');
    const [saveStatus, setSaveStatus] = useState('');
    const [loading, setLoading] = useState(true);

    // 加载设置
    useEffect(() => {
        if (isRoot) {
            socketEventManager.emit('get_profanity_settings', (settings) => {
                if (settings) {
                    setProfanityMaxViolations(settings.maxViolations || '3');
                    setProfanityMuteDuration(settings.muteDuration || '30');
                }
                setLoading(false);
            });
        } else {
            setLoading(false);
        }
    }, [isRoot]);

    const handleSaveSetting = (key, value) => {
        if (!isRoot) {
            setSaveStatus('⚠️ 权限不足');
            setTimeout(() => setSaveStatus(''), 2000);
            return;
        }

        adminActions.updateSetting(key, value);
        setSaveStatus('✓ 已保存');
        setTimeout(() => setSaveStatus(''), 2000);
    };

    const handleSaveProfanitySettings = () => {
        if (!isRoot) {
            setSaveStatus('⚠️ 权限不足');
            setTimeout(() => setSaveStatus(''), 2000);
            return;
        }

        socketEventManager.emit('update_profanity_settings', {
            maxViolations: profanityMaxViolations,
            muteDuration: profanityMuteDuration
        });
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="text-white/60">加载设置中...</div>
            </div>
        );
    }

    if (!isRoot) {
        return (
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6">
                <div className="flex items-center gap-3 mb-2">
                    <AlertTriangle className="w-6 h-6 text-red-400" />
                    <h3 className="text-lg font-bold text-red-400">权限不足</h3>
                </div>
                <p className="text-white/60 text-sm">
                    服务器设置仅限顶级管理员（ROOT）访问和修改
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* 权限提示 */}
            <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
                <div className="flex items-center gap-2">
                    <Shield className="w-5 h-5 text-blue-400" />
                    <span className="text-sm text-blue-300 font-medium">
                        您正在以ROOT权限修改服务器设置，所有更改将立即生效
                    </span>
                </div>
            </div>

            {/* 安全设置区域 */}
            <div className="bg-white/5 p-6 rounded-xl border border-white/10">
                <div className="flex items-center gap-2 mb-4">
                    <Settings className="w-5 h-5 text-yellow-500" />
                    <h3 className="text-lg font-bold text-white">安全控制</h3>
                </div>

                <div className="space-y-4">
                    {/* IP封禁限制设置 */}
                    <div className="bg-black/20 p-4 rounded-lg border border-white/5">
                        <label className="block text-sm font-medium text-white/80 mb-2">
                            单IP封禁账号上限
                        </label>
                        <p className="text-xs text-white/50 mb-3">
                            当某个IP地址关联的被封禁账号数量达到此上限时，将禁止该IP注册新账号
                        </p>
                        <div className="flex gap-3 items-center">
                            <input
                                type="number"
                                min="1"
                                max="100"
                                value={maxBannedAccountsPerIp}
                                onChange={(e) => setMaxBannedAccountsPerIp(e.target.value)}
                                className="flex-1 bg-black/30 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-yellow-500/50 transition"
                                placeholder="默认: 3"
                            />
                            <Button
                                variant="primary"
                                onClick={() => handleSaveSetting('max_banned_accounts_per_ip', maxBannedAccountsPerIp)}
                                className="flex items-center gap-2"
                            >
                                <Save className="w-4 h-4" />
                                保存
                            </Button>
                        </div>
                    </div>

                    {/* 脏字过滤自动禁言设置 */}
                    <div className="bg-black/20 p-4 rounded-lg border border-red-500/20">
                        <label className="block text-sm font-medium text-white/80 mb-2">
                            🚫 脏字过滤自动禁言
                        </label>
                        <p className="text-xs text-white/50 mb-4">
                            当用户在消息中使用脏话达到设定次数后，系统将自动禁言该用户
                        </p>

                        <div className="space-y-3">
                            <div>
                                <label className="text-xs text-white/60 block mb-1">
                                    触发禁言的违规次数（24小时内）
                                </label>
                                <input
                                    type="number"
                                    min="1"
                                    max="20"
                                    value={profanityMaxViolations}
                                    onChange={(e) => setProfanityMaxViolations(e.target.value)}
                                    className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-red-500/50 transition"
                                    placeholder="默认: 3"
                                />
                                <p className="text-xs text-white/40 mt-1">
                                    达到 {profanityMaxViolations} 次违规后将自动禁言
                                </p>
                            </div>

                            <div>
                                <label className="text-xs text-white/60 block mb-1">
                                    自动禁言时长（分钟）
                                </label>
                                <input
                                    type="number"
                                    min="5"
                                    max="1440"
                                    value={profanityMuteDuration}
                                    onChange={(e) => setProfanityMuteDuration(e.target.value)}
                                    className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-red-500/50 transition"
                                    placeholder="默认: 30"
                                />
                                <p className="text-xs text-white/40 mt-1">
                                    自动禁言 {profanityMuteDuration} 分钟
                                </p>
                            </div>

                            <Button
                                variant="primary"
                                onClick={handleSaveProfanitySettings}
                                className="flex items-center gap-2 w-full justify-center"
                            >
                                <Save className="w-4 h-4" />
                                保存脏字过滤设置
                            </Button>
                        </div>

                        <div className="mt-3 text-xs text-yellow-200/60 bg-yellow-500/10 border border-yellow-500/20 rounded px-3 py-2">
                            💡 提示：脏话消息将被***替换，不会显示在弹幕中
                        </div>
                    </div>

                    {saveStatus && (
                        <div className={`text-sm ${saveStatus.includes('⚠️') ? 'text-red-400' : 'text-green-400'} animate-pulse text-center py-2`}>
                            {saveStatus}
                        </div>
                    )}
                </div>
            </div>

            {/* 设置说明 */}
            <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                <h4 className="text-sm font-bold text-white/60 mb-2 uppercase tracking-wider">
                    设置说明
                </h4>
                <ul className="text-xs text-white/50 space-y-1 list-disc list-inside">
                    <li>设置修改后立即生效，无需重启服务器</li>
                    <li>脏字过滤基于24小时滚动窗口统计违规次数</li>
                    <li>被自动禁言的用户可由管理员手动解除禁言</li>
                    <li>建议定期检查和调整安全参数以应对不同情况</li>
                    <li>所有设置变更都会被记录在服务器日志中</li>
                </ul>
            </div>
        </div>
    );
};

export default SettingsTab;
