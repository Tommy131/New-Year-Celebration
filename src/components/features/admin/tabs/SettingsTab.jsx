import React, { useState } from 'react';
import { Settings, Save } from 'lucide-react';
import { Button } from '../../../ui/common/Button';

/**
 * 服务器设置管理标签页
 * 允许管理员配置服务器级别的安全和行为设置
 */
const SettingsTab = ({ adminActions }) => {
    const [maxBannedAccountsPerIp, setMaxBannedAccountsPerIp] = useState('3');
    const [saveStatus, setSaveStatus] = useState('');

    const handleSaveSetting = (key, value) => {
        adminActions.updateSetting(key, value);
        setSaveStatus('已保存');
        setTimeout(() => setSaveStatus(''), 2000);
    };

    return (
        <div className="space-y-6">
            {/* 安全设置区域 */}
            <div className="bg-white/5 p-6 rounded-xl border border-white/10">
                <div className="flex items-center gap-2 mb-4">
                    <Settings className="w-5 h-5 text-yellow-500" />
                    <h3 className="text-lg font-bold text-white">安全控制</h3>
                </div>

                {/* IP封禁限制设置 */}
                <div className="space-y-4">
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
                        {saveStatus && (
                            <div className="mt-2 text-xs text-green-400 animate-pulse">
                                ✓ {saveStatus}
                            </div>
                        )}
                    </div>

                    {/* 未来可扩展的其他设置 */}
                    <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
                        <p className="text-xs text-blue-300 flex items-center gap-2">
                            <span className="text-lg">💡</span>
                            <span>更多安全设置选项即将推出...</span>
                        </p>
                    </div>
                </div>
            </div>

            {/* 设置说明 */}
            <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                <h4 className="text-sm font-bold text-white/60 mb-2 uppercase tracking-wider">
                    设置说明
                </h4>
                <ul className="text-xs text-white/50 space-y-1 list-disc list-inside">
                    <li>设置修改后立即生效，无需重启服务器</li>
                    <li>建议定期检查和调整安全参数以应对不同情况</li>
                    <li>所有设置变更都会被记录在服务器日志中</li>
                </ul>
            </div>
        </div>
    );
};

export default SettingsTab;
