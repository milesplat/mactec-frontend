import { Bell, Settings } from "lucide-react";

function MobileHeader() {
  return (
    <div className="fixed md:hidden top-0 left-0 right-0 h-14 bg-white dark:bg-black border-b 
    border-gray-200 dark:border-gray-800 text-black dark:text-white flex items-center 
    justify-between px-4 z-50">

      {/* LOGO */}
      <div className="font-bold text-lg">
        Mac
      </div>

      {/* RIGHT ICONS */}
      <div className="flex items-center gap-4 text-gray-600 dark:text-gray-300">

        <button className="relative">
          <Bell size={20} />

          {/* Notification Dot */}
          <span className="absolute -top-1 -right-1 h-2 w-2 bg-red-500 rounded-full"></span>
        </button>

        <button>
          <Settings size={20} />
        </button>

      </div>

    </div>
  );
}

export default MobileHeader;