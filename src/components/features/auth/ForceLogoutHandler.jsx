import React, { useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Modal, Button } from '../../ui/common';

export const ForceLogoutHandler = ({ onLogout }) => {
  const [showModal, setShowModal] = useState(false);
  const [logoutReason, setLogoutReason] = useState('');

  useEffect(() => {
    const handleForceLogout = (event) => {
      const { reason } = event.detail;
      setLogoutReason(reason);
      setShowModal(true);
    };

    window.addEventListener('force_logout', handleForceLogout);

    return () => {
      window.removeEventListener('force_logout', handleForceLogout);
    };
  }, []);

  const handleClose = () => {
    setShowModal(false);
    if (onLogout) {
      onLogout();
    } else {
      // 刷新页面返回登录
      window.location.reload();
    }
  };

  return (
    <Modal
      isOpen={showModal}
      onClose={handleClose}
      title="登出通知"
      type="warning"
    >
      <div className="space-y-4">
        <p className="text-white/90 text-sm leading-relaxed p-4 bg-black/20 rounded-xl border border-white/5 whitespace-pre-wrap">
          {logoutReason || '您的账号已在其他位置登录'}
        </p>

        <div className="p-4 bg-yellow-500/10 rounded-xl border border-yellow-500/20">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-white/80">
              <p className="font-bold mb-2">出于安全考量：</p>
              <ul className="list-disc list-inside space-y-1.5 opacity-80">
                <li>一个账号仅支持单一设备登录</li>
                <li>如非本人操作，请务必立即修改密码</li>
                <li>您可以尝试重新登录以重新获得访问权</li>
              </ul>
            </div>
          </div>
        </div>

        <Button
          onClick={handleClose}
          fullWidth
          variant="primary"
          className="mt-2"
        >
          返回登录页面
        </Button>
      </div>
    </Modal>
  );
};
