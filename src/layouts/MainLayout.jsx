import MobileHeader from "../components/MobileHeader";
import MobileBottomNav from "../components/MobileBottomNav";
import DesktopSidebar from "../components/DesktopSidebar";
import RightSidebar from "../components/RightSidebar";
import { useLocation } from "react-router-dom";

function MainLayout({ children }) {
  const location = useLocation();

  const hideMobileNav = [
    "/post/",
    "/edit-post/",
    "/create-post",
    "/settings"
  ];

  const shouldHideMobileNav = hideMobileNav.some((path) =>
    location.pathname.startsWith(path)
  );
  return (
    <div className="min-h-screen flex bg-white text-black dark:bg-black dark:text-white">
      {/* LEFT SIDEBAR */}
      <div className="hidden md:block w-105 sticky top-0 h-screen border-r bg-white dark:bg-dark 
      border-gray-300 dark:border-gray-800 text-gray-600 dark:text-white">
        <DesktopSidebar />
      </div>

      {/* CENTER */}
      <div className="flex-1 flex justify-center min-w-0">

        <main className="w-full max-w-xl lg:max-w-5xl pt-15 md:pt-1 min-w-0">
          {children}
        </main>

      </div>

      {/* RIGHT SIDEBAR */}
      <div className="hidden xl:block w-140 sticky top-0 h-screen border-l p-4  border-gray-300
       dark:border-gray-800">
        <RightSidebar />
      </div>

      {/* MOBILE HEADER */}
      <>
        {!shouldHideMobileNav && (
          <MobileHeader />
        )}
      </>

      {/* MOBILE BOTTOM NAV */}
      <>
        {!shouldHideMobileNav && (
          <MobileBottomNav />
        )}
      </>

    </div>
  );
}

export default MainLayout;