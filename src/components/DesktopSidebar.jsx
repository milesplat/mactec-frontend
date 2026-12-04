import { Home, Search, PlusCircle, MessageCircle, Bell, Settings, LogOut } from 'lucide-react';

import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

import useNotificationStore from '../store/useNotificationStore';
import useMessageStore from '../store/useMessageStore';
import useAuthStore from '../store/useAuthStore';
import Avatar from '../components/Avatar';

function DesktopSidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const user = useAuthStore((state) => state.user);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  const unreadCount = useNotificationStore((state) => state.unreadCount);
  const clearUnreadCount = useNotificationStore((state) => state.clearUnreadCount);
  const unreadMessageCount = useMessageStore((state) => state.unreadCount);

  const linkClass = ({ isActive }) =>
    `flex items-center gap-5 px-4 py-3 rounded-md transition
     ${
       isActive ? 'bg-red-600 text-white' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
     }`;

  const handleCreate = () => {
    if (!user) {
      toast.error('Please login to create a post');
      navigate('/login');
      return;
    }

    navigate('/create');
  };

  const handleMessages = () => {
    if (!user) {
      toast.error('Please login to access messages');
      navigate('/login');
      return;
    }

    navigate('/messages');
  };

  const handleProfile = () => {
    if (!user) {
      toast.error('Please login to view your profile');
      navigate('/login');
      return;
    }

    navigate(`/profile/${user._id || user.id}`);
  };

  const handleSettings = () => {
    if (!user) {
      toast.error('Please login to access settings');
      navigate('/login');
      return;
    }

    navigate('/settings');
  };

  const handleLogout = () => {
    clearAuth();
    navigate('/login');
  };

  return (
    <aside className="flex h-screen flex-col overflow-y-auto border-gray-200 bg-white p-4 text-black 
         dark:border-gray-800 dark:bg-black dark:text-white">
      {/* Logo */}
      <h1 className="mb-8 text-2xl font-bold text-red-600">Mactec</h1>

      {/* Navigation */}
       <nav className="flex flex-col gap-3 px-2 text-[18px] font-bold">
        <NavLink to="/" className={linkClass}>
          <Home size={28} />
          Home
        </NavLink>

        <NavLink to="/search" className={linkClass}>
          <Search size={28} />
          Search
        </NavLink>

        <button
          type="button"
          onClick={handleCreate}
          className={linkClass({
            isActive: location.pathname === '/create',
          })}
        >
          <PlusCircle size={28} />
          Create
        </button>

        <button
          type="button"
          onClick={handleMessages}
          className={linkClass({
            isActive: location.pathname.startsWith('/messages'),
          })}
        >
          <div className="relative">
            <MessageCircle size={28} />

            {unreadMessageCount > 0 && (
              <span className="absolute -top-2 -right-3 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                {unreadMessageCount > 99 ? '99+' : unreadMessageCount}
              </span>
            )}
          </div>
          Messages
        </button>

        <NavLink
          to="/notifications"
          onClick={() => {
            clearUnreadCount();
          }}
          className={linkClass}
        >
          <div className="relative">
            <Bell size={28} />

            {unreadCount > 0 && (
              <span className="absolute -top-2 -right-3 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </div>
          Notifications
        </NavLink>

        {/* PROFILE */}
        <button
          type="button"
          onClick={handleProfile}
          className={linkClass({
            isActive: location.pathname.startsWith('/profile/'),
          })}
        >
          <Avatar src={user?.profilePicture} alt={user?.firstName || 'Profile'} size="sm" />

          <span className="truncate">
            {[user?.firstName, user?.otherName, user?.lastName].filter(Boolean).join(' ') || 'Profile'}
          </span>
        </button>

        <button
          type="button"
          onClick={handleSettings}
          className={linkClass({
            isActive: location.pathname === '/settings',
          })}
        >
          <Settings size={28} />
          Settings
        </button>

        {/* LOGOUT */}
        <button
          type="button"
          onClick={handleLogout}
          className="mt-6 flex items-center gap-3 rounded-md px-3 py-2 text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
        >
          <LogOut size={28} />
          Logout
        </button>
      </nav>
    </aside>
  );
}

export default DesktopSidebar;
