import React, { memo } from 'react';
import { Sparkles } from 'lucide-react';
import { formatDateTime } from '../../../../utils/time';
import { ROLES } from '../../../../utils/constants';
import { getMessageUserStatus } from '../../../../utils/userStatus';
import { getWishCardClass } from '../../../../utils/classNames';
import { RoleBadge } from '../../../ui/common';

const WishCard = ({ wish, userRolesMap, displayTimezone }) => {
    const { role: currentRole, isMuted, isBanned } = getMessageUserStatus(wish, userRolesMap);
    const isRoot = currentRole === ROLES.ROOT;
    const isAdmin = currentRole === ROLES.ADMIN || currentRole === ROLES.ROOT;

    return (
        <div className={getWishCardClass({ role: currentRole, isMuted, isBanned })}>
            <div className="flex items-center gap-2 mb-1">
                {currentRole !== ROLES.USER && <RoleBadge role={currentRole} size="sm" />}

                <span
                    className={`font-bold text-sm transition-all duration-300 ${isRoot
                        ? 'text-yellow-300 drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]'
                        : isAdmin
                            ? 'text-purple-200'
                            : 'text-pink-100'
                        }`}
                    style={{
                        color: isRoot
                            ? undefined
                            : isAdmin
                                ? '#FBBF24'
                                : wish.color
                    }}
                >
                    {wish.user}
                </span>

                {wish.timezone && (
                    <span className="text-[10px] text-white/20 ml-auto font-mono whitespace-nowrap">
                        {wish.timezone}
                    </span>
                )}
            </div>

            <p className={`text-white/90 text-sm leading-relaxed whitespace-pre-wrap break-words mt-2 ${isRoot ? 'font-medium text-yellow-50' : ''
                }`}>
                {wish.text}
            </p>

            {/* Decorative stars for root users */}
            {isRoot && (
                <div className="absolute top-2 right-2 text-yellow-400/30 animate-pulse">
                    <Sparkles className="w-4 h-4" />
                </div>
            )}

            <div className="absolute bottom-2 right-3 text-[9px] text-white/20 font-mono">
                {formatDateTime(wish.time, displayTimezone)}
            </div>
        </div>
    );
};

export default memo(WishCard);
