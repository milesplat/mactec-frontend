import { Home, Search, PlusCircle, MessageCircle, Bell, User, Settings, LogOut } from 'lucide-react';

import { NavLink } from 'react-router-dom';

function DesktopSidebar() {
  const linkClass = ({ isActive }) =>
    `flex items-center gap-5 px-4 py-3 rounded-md transition
     ${
       isActive ? 'bg-red-600 text-white' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
     }`;

  return (
    <aside className="min-h-screen border-gray-200 bg-white p-4 text-black dark:border-gray-800 dark:bg-black dark:text-white">
      {/* Logo */}
      <h1 className="mb-8 text-2xl font-bold text-red-600">Mactec</h1>

      {/* Navigation */}
      <nav className="flex flex-col gap-6 px-10 text-[20px] font-bold">
        <NavLink to="/" className={linkClass}>
          <Home size={28} />
          Home
        </NavLink>

        <NavLink to="/search" className={linkClass}>
          <Search size={28} />
          Search
        </NavLink>

        <NavLink to="/create" className={linkClass}>
          <PlusCircle size={28} />
          Create
        </NavLink>

        <NavLink to="/messages" className={linkClass}>
          <MessageCircle size={28} />
          Messages
        </NavLink>

        <NavLink to="/notifications" className={linkClass}>
          <Bell size={28} />
          Notifications
        </NavLink>

        <NavLink to="/profile/123" className={linkClass}>
          <User size={28} />
          Profile
        </NavLink>

        <NavLink to="/settings" className={linkClass}>
          <Settings size={28} />
          Settings
        </NavLink>

        <button className="mt-6 flex items-center gap-3 rounded-md px-3 py-2 text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800">
          <LogOut size={28} />
          Logout
        </button>
      </nav>
    </aside>
  );
}

export default DesktopSidebar;
