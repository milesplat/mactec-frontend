import { useEffect } from 'react';
import AuthInitializer from './components/AuthInitializer';
import AppRouter from './routes/AppRouter';
import useThemeStore from "./store/themeStore";
import { Toaster } from 'react-hot-toast';


function App() {
const theme = useThemeStore((state) => state.theme);

useEffect(() => {

  if (theme === "dark") {
    document.documentElement.classList.add("dark");
  } else {
    document.documentElement.classList.remove("dark");
  }

}, [theme]);
  return (
    <div>
       <Toaster
        position="top-center"
        reverseOrder={false}
      />

          <AuthInitializer>

            <AppRouter />
             
         </AuthInitializer>

      
    </div>
  )
}

export default App