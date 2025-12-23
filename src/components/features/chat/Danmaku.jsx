import React, { useMemo } from 'react';
import { DanmakuRoot } from './danmaku/DanmakuRoot';
import { DanmakuAdmin } from './danmaku/DanmakuAdmin';
import { DanmakuUser } from './danmaku/DanmakuUser';
import { getDanmakuLayout } from './danmaku/utils';
import './Danmaku.css';

export const Danmaku = ({ danmakus, userRolesMap }) => {
  // Get real-time user role
  const getUserRole = (dm) => {
    if (userRolesMap && dm.user_uuid && userRolesMap[dm.user_uuid]) {
      return userRolesMap[dm.user_uuid].role;
    }
    return dm.role || 'user';
  };

  return (
    <div className="fixed top-24 left-0 right-0 h-48 pointer-events-none z-30 overflow-hidden">
      {danmakus.map((dm, idx) => {
        const role = getUserRole(dm);
        const isRoot = role === 'root';
        const isAdmin = role === 'admin' || role === 'root';

        const { top, delay } = getDanmakuLayout(idx);

        // Select animation and component
        let animationClass = 'danmaku-move-normal';
        let Component = <DanmakuUser user={dm.user} text={dm.text} color={dm.color} />;

        if (isRoot) {
          animationClass = 'danmaku-move-premium';
          Component = <DanmakuRoot user={dm.user} text={dm.text} />;
        } else if (isAdmin) {
          animationClass = 'danmaku-move-vip';
          Component = <DanmakuAdmin user={dm.user} text={dm.text} />;
        }

        return (
          <div
            key={dm.id}
            className={`absolute whitespace-nowrap flex items-center gap-2 ${animationClass}`}
            style={{ top, animationDelay: delay }}
          >
            {Component}
          </div>
        );
      })}
    </div>
  );
};
