import { useNavigate } from "react-router-dom";
import { ArrowLeft } from 'lucide-react';
import useAuthStore from "../store/useAuthStore";
import useThemeStore from "../store/themeStore";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button"

function SettingsPage() {
  const theme = useThemeStore((state) => state.theme);

  const toggleTheme = useThemeStore(
    (state) => state.toggleTheme
  );

  const navigate = useNavigate();

  const clearAuth = useAuthStore(
    (state) => state.clearAuth
  );

  const handleLogout = () => {

    localStorage.removeItem("token");

    clearAuth();

    navigate("/login");

  };
  

  return (
    <Card className="max-w-3xl mx-auto px-4 py-2">
      
  <div className="flex h-12 items-center md:hidden">
    <button
      type="button"
      onClick={() => navigate(-1)}
      className="flex h-9 w-9 items-center justify-center rounded-full text-gray-700 transition 
      hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-neutral-900"
      aria-label="Go back"
    >
      <ArrowLeft size={22} />
    </button>
  </div>

  <div className="-mx-4 border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-black"></div>

      <h1 className="text-3xl mt-2 font-bold mb-8">
        Settings
      </h1>

      {/* Account Section */}

      <div className="rounded-xl shadow mb-6">

        <Button
          onClick={() => navigate("/account-settings")}
          className="w-full text-left p-4 hover:bg-gray-50"
        >
          Account Settings
        </ Button>

      </div>

      {/* Saved Posts */}

      <div className="rounded-xl shadow mb-6">

        <Button
          onClick={() => navigate("/saved-posts")}
          className="w-full text-left p-4 hover:bg-gray-50"
        >
          Saved Posts
        </Button>

      </div>

      {/* Theme */}

      <Button
        onClick={toggleTheme}
        className="bg-red-600 text-white px-4 py-2 rounded-md"
      >
        {theme === "light" ? "Dark Mode" : "Light Mode"}
      </Button>

      {/* Logout */}

      <Button
        onClick={handleLogout}
        className="w-full bg-red-600 text-white font-bold mt-6 rounded-3xl p-4"
      >
        Log Out
      </Button>

    </Card>
  );
}

export default SettingsPage;