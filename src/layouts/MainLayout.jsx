import MobileHeader from '../components/MobileHeader';
import MobileBottomNav from '../components/MobileBottomNav';
import DesktopSidebar from '../components/DesktopSidebar';
import RightSidebar from '../components/RightSidebar';
import { useLocation } from 'react-router-dom';

function MainLayout({ children }) {
  const location = useLocation();

  const hideMobileNav = ['/post/', '/edit-post/', '/create-post', '/settings', '/search'];

  const shouldHideMobileNav = hideMobileNav.some((path) => location.pathname.startsWith(path));
  return (
    <div className="flex min-h-screen bg-white text-black dark:bg-black dark:text-white">
      {/* LEFT SIDEBAR */}
      <div className="dark:bg-dark sticky top-0 hidden h-screen w-105 border-r border-gray-300 bg-white text-gray-600 md:block dark:border-gray-800 dark:text-white">
        <DesktopSidebar />
      </div>

      {/* CENTER */}
      <div className="flex min-w-0 flex-1 justify-center">
        <main
          className={`w-full max-w-xl min-w-0 lg:max-w-5xl ${
            location.pathname === '/search' ? 'pt-0' : 'pt-10 md:pt-0'
          }`}
        >
          {children}
        </main>
      </div>

      {/* RIGHT SIDEBAR */}
      <div className="sticky top-0 hidden h-screen w-140 border-l border-gray-300 p-4 xl:block dark:border-gray-800">
        <RightSidebar />
      </div>

      {/* MOBILE HEADER */}
      <>{!shouldHideMobileNav && <MobileHeader />}</>

      {/* MOBILE BOTTOM NAV */}
      <>{!shouldHideMobileNav && <MobileBottomNav />}</>
    </div>
  );
}

export default MainLayout;
