import {
  Home,
  Search,
  PlusCircle,
  MessageCircle,
  User,
} from "lucide-react";

import { NavLink } from "react-router-dom";
import usePostComposerStore from "../store/usePostComposerStore";

function MobileBottomNav() {
  const openComposer = usePostComposerStore(
    (state) => state.openComposer
  );
  const navClass = ({ isActive }) =>
    `flex flex-col items-center justify-center ${
      isActive
        ? "text-red-600"
        : "text-gray-500 dark:text-gray-300"
    }`;

  return (
   <nav className="fixed bottom-0 left-0 right-0 h-16 bg-white dark:bg-black border-t border-gray-200 
   dark:border-gray-800 flex justify-around items-center md:hidden">

      <NavLink
        to="/"
        className={navClass}
      >
        <Home size={22} />
      </NavLink>

      <NavLink
        to="/search"
        className={navClass}
      >
        <Search size={22} />
      </NavLink>

      <button
        onClick={openComposer}
        className="text-red-600"
      >
        <PlusCircle size={28} />
      </button>

      <NavLink
        to="/messages"
        className={navClass}
      >
        <MessageCircle size={22} />
      </NavLink>

      <NavLink
        to="/profile/123"
        className={navClass}
      >
        <User size={22} />
      </NavLink>

    </nav>
  );
}

export default MobileBottomNav;