import MobileHeader from '../components/MobileHeader';
import MobileBottomNav from '../components/MobileBottomNav';
import DesktopSidebar from '../components/DesktopSidebar';
import RightSidebar from '../components/RightSidebar';
import { useLocation } from 'react-router-dom';
import api from '../lib/axios';
import useNotificationStore from '../store/useNotificationStore';
import useMessageStore from '../store/useMessageStore';
import { useEffect } from 'react';
import useAuthStore from '../store/useAuthStore';
import CreatePostModal from '../features/posts/CreatePostModal';
import useFeedPostStore from '../store/useFeedPostStore';

function MainLayout({ children }) {
  const location = useLocation();

  const setUnreadCount = useNotificationStore((state) => state.setUnreadCount);
  const user = useAuthStore((state) => state.user);
  
  const setUnreadMessageCount = useMessageStore(
    (state) => state.setUnreadCount
  );

  const setCreatedPost = useFeedPostStore(
  (state) => state.setCreatedPost
);

const setPostUpload = useFeedPostStore(
  (state) => state.setPostUpload
);

  

  /*
   * -----------------------------------------
   * UNREAD MESSAGE COUNT
   * -----------------------------------------
   */

  useEffect(() => {
    if (!user?._id) {
      setUnreadMessageCount(0);
      return;
    }

    const fetchUnreadMessageCount = async () => {
      try {
        const res = await api.get('/messages/unread-count');

        setUnreadMessageCount(
          res.data.unreadCount || 0
        );
      } catch (error) {
        console.error(
          'Failed to fetch unread message count:',
          error
        );
      }
    };

    fetchUnreadMessageCount();

    const interval = setInterval(
      fetchUnreadMessageCount,
      5000
    );

    return () => clearInterval(interval);
  }, [user?._id, setUnreadMessageCount]);

  /*
   * -----------------------------------------
   * UNREAD NOTIFICATION COUNT
   * -----------------------------------------
   */

  useEffect(() => {
    const fetchUnreadCount = async () => {
      try {
        const res = await api.get('/notifications/unread-count');

        setUnreadCount(res.data.unreadCount || 0);
      } catch (error) {
        console.error(
          'Failed to fetch unread notification count:',
          error
        );
      }
    };

    fetchUnreadCount();

    const interval = setInterval(
      fetchUnreadCount,
      5000
    );

    return () => clearInterval(interval);
  }, [setUnreadCount]);

  const hideMobileNav = [
    '/post/',
    '/edit-post/',
    '/create-post',
    '/settings',
    '/search',
    '/profile',
  ];

  const shouldHideMobileNav = hideMobileNav.some((path) =>
    location.pathname.startsWith(path)
  );

  const isMessagesPage = location.pathname === '/messages';

  const hasOpenChat =
    isMessagesPage &&
    new URLSearchParams(location.search).has('user');

  return (
    <div className="flex min-h-screen bg-white text-black dark:bg-black dark:text-white">

      {/* LEFT SIDEBAR */}
      <div className="dark:bg-dark sticky top-0 hidden h-screen w-62 border-r border-gray-300 bg-white 
         text-gray-600 md:block dark:border-gray-800 dark:text-white">
        <DesktopSidebar />
      </div>

      {/* CENTER */}
      <div
        className={`flex min-w-0 flex-1 ${
          location.pathname === '/messages'
            ? 'justify-start'
            : 'justify-center'
        }`}
      >
        <main
          className={`w-full min-w-0 ${
            location.pathname === '/messages'
              ? 'max-w-none'
              : 'max-w-xl lg:max-w-5xl'
          } ${
            location.pathname === '/search' ||
            location.pathname === '/settings' ||
            location.pathname.startsWith('/profile/') ||
            location.pathname === '/messages'
              ? 'pt-0'
              : 'pt-10 md:pt-0'
          }`}
        >
          {children}
        </main>
      </div>

      {location.pathname !== '/messages' && (
        <div className="sticky top-0 hidden h-screen w-90 border-l border-gray-300 p-4 xl:block dark:border-gray-800">
          <RightSidebar />
        </div>
      )}

      {/* MOBILE HEADER */}
      <>
        {!shouldHideMobileNav && !isMessagesPage && <MobileHeader />}
      </>

      {/* MOBILE BOTTOM NAV */}
      <>
        {!shouldHideMobileNav && !hasOpenChat && <MobileBottomNav />}
      </>

            {/* GLOBAL CREATE POST MODAL */}
      <CreatePostModal
        onPostCreated={setCreatedPost}
        onUploadStateChange={setPostUpload}
      />
    </div>
  );
}

export default MainLayout;