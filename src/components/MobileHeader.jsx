import { Bell, Settings } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import useNotificationStore from '../store/useNotificationStore';

function MobileHeader() {
  const navigate = useNavigate();
  const location = useLocation();

  const unreadCount = useNotificationStore((state) => state.unreadCount);

  const clearUnreadCount = useNotificationStore((state) => state.clearUnreadCount);

  const isNotificationsPage = location.pathname === '/notifications';

  return (
    <div className="fixed top-0 right-0 left-0 z-50 flex h-14 items-center justify-between border-b border-gray-200 bg-white px-4 text-black md:hidden dark:border-gray-800 dark:bg-black dark:text-white">
      {isNotificationsPage ? (
        <>
          {/* NOTIFICATIONS TITLE */}
          <div className="absolute ml-16 -translate-x-1/2 text-xl font-bold">Notifications</div>

          {/* SETTINGS */}
          <button
            type="button"
            onClick={() => navigate('/settings')}
            className="ml-auto text-gray-600 dark:text-gray-300"
          >
            <Settings size={20} />
          </button>
        </>
      ) : (
        <>
          {/* LOGO */}
          <div className="text-lg font-bold">Mac</div>

          {/* RIGHT ICONS */}
          <div className="flex items-center gap-4 text-gray-600 dark:text-gray-300">
            <button
              type="button"
              onClick={() => {
                clearUnreadCount();
                navigate('/notifications');
              }}
              className="relative"
            >
              <Bell size={20} />

              {unreadCount > 0 && (
                <span className="absolute -top-2 -right-2 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </button>

            <button type="button" onClick={() => navigate('/settings')}>
              <Settings size={20} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default MobileHeader;
