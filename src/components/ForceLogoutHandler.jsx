// components/ForceLogoutHandler.jsx
import React, { useEffect, useState } from 'react';
import { Modal } from './Modal';
import { AlertTriangle } from 'lucide-react';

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
      title="账号已在其他设备登录"
      type="warning"
      message={logoutReason}
      extraContent={
        <div className="mt-4 p-3 bg-yellow-500/20 rounded-lg border border-yellow-400/30">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-white/90">
              <p className="font-semibold mb-2">为了账号安全：</p>
              <ul className="list-disc list-inside space-y-1">
                <li>一个账号同一时间只能在一台设备登录</li>
                <li>如果这不是您的操作，请立即修改密码</li>
                <li>您可以重新登录以踢出其他设备</li>
              </ul>
              <button
                onClick={handleClose}
                className="mt-3 w-full px-3 py-2 bg-blue-500/80 hover:bg-blue-500 text-white rounded-lg transition text-sm font-medium"
              >
                返回登录页面
              </button>
            </div>
          </div>
        </div>
      }
    />
  );
};
