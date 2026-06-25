import { useEffect, useState } from "react";
import useAuthStore from "../store/useAuthStore"
import api from "../lib/axios";

function AuthInitializer({ children }) {
    const [loading, setLoading] = useState(true);
    const setAuth = useAuthStore((state) => state.setAuth);

    useEffect(() => {
        const restoreSession = async () => {
            const token = localStorage.getItem("token");

            if (!token) {
                setLoading(false);
                return;
            }

            try {
                const res = await api.get("/auth/me");

                setAuth(res.data.user, token);
            } catch (error) {
                console.log(error);

                localStorage.removeItem("token");
            }finally {
                setLoading(false);
            }
        };

        restoreSession();
    }, [setAuth])

  if (loading) {
    return null;
  }  

    
  return children;
}

export default AuthInitializer;