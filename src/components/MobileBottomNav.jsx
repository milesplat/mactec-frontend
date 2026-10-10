import {
  Home,
  Search,
  PlusCircle,
  MessageCircle,
  User,
} from 'lucide-react';

import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

import usePostComposerStore from '../store/usePostComposerStore';
import useMessageStore from "../store/useMessageStore";
import useAuthStore from '../store/useAuthStore';

function MobileBottomNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const unreadMessageCount = useMessageStore(
  (state) => state.unreadCount
);

  const user = useAuthStore((state) => state.user);

  const openComposer = usePostComposerStore(
    (state) => state.openComposer
  );

  const navClass = ({ isActive }) =>
    `flex flex-col items-center justify-center ${
      isActive
        ? 'text-red-600'
        : 'text-gray-500 dark:text-gray-300'
    }`;

  const handleCreatePost = () => {
    if (!user) {
      toast.error('Please login to create a post');
      navigate('/login');
      return;
    }

    openComposer();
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

  return (
    <nav className="fixed right-0 bottom-0 left-0 flex h-16 items-center justify-around border-t border-gray-200 bg-white md:hidden dark:border-gray-800 dark:bg-black">
      <NavLink to="/" className={navClass}>
        <Home size={22} />
      </NavLink>

      <NavLink to="/search" className={navClass}>
        <Search size={22} />
      </NavLink>

      <button
        type="button"
        onClick={handleCreatePost}
        className="text-red-600"
      >
        <PlusCircle size={28} />
      </button>

      <button
        type="button"
        onClick={handleMessages}
        className={navClass({
          isActive: location.pathname === '/messages',
        })}
      >
        <div className="relative">
  <MessageCircle size={24} />

  {unreadMessageCount > 0 && (
    <span className="absolute -right-3 -top-2 flex min-h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[9px] font-bold text-white">
      {unreadMessageCount > 99
        ? "99+"
        : unreadMessageCount}
    </span>
  )}
</div>
      </button>

      <button
        type="button"
        onClick={handleProfile}
        className={navClass({
          isActive: location.pathname.startsWith('/profile/'),
        })}
      >
        <User size={22} />
      </button>
    </nav>
  );
}

export default MobileBottomNav;