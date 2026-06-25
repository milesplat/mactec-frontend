import { useNavigate } from "react-router-dom"
import useAuthStore from "../store/useAuthStore";
import { useState } from "react";
import toast from "react-hot-toast";
import AuthLayout from "../layouts/AuthLayout";
import api from "../lib/axios";

function LoginPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    if(!email || !password) {
      toast.error("Please fill all fields");
      return;
    }

    try {
      setLoading(true);

      const res = await api.post("/auth/login",
        { email, password, }
      );

      const { token, user } = res.data;

      //save to zustand
      setAuth(user, token);

      //save to localStorage (important)
      localStorage.setItem("token", token);

      toast.success("Login successful")

      if (!user.isProfileComplete) {
          navigate("/complete-profile");
        } else {
          navigate("/");
      }

    } catch (error) {
      console.log(error);
      toast.error(
        error?.response?.data?.message || "Login failed"
      );
    } finally{
      setLoading(false);
    }
  }

  
  return (
    <AuthLayout className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <form 
       onSubmit={handleLogin}
       className="w-full max-w-md md:max-w-2xl bg-white p-6 rounded-xl shadow"
      >
        <h2 className="text-3xl md:hidden font-bold mb-25 text-red-600 text-center">Mactec</h2>
        <h1 className="text-2xl font-medium mb-6 text-center">
          Log in to Mactec
        </h1>

        <input 
         type="email"
         placeholder="Email"
         className="w-full border-2 rounded-xl border-gray-300 p-6 mb-4 outline-none"
         value={email}
         onChange={(e) => setEmail(e.target.value)}
         />


        <input 
         type="password"
         placeholder="Password"
         className="w-full border-2 rounded-lg border-gray-300 p-6 mb-4 outline-none"
         value={password}
         onChange={(e) => setPassword(e.target.value)}
         />

         <button
          disabled={loading}
          className="w-full font-bold text-xl mt-5 rounded-3xl bg-red-600 text-white p-3 
          flex items-center justify-center text-center"
         >
            {loading ? (
                <div className="size-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                "Log in"
              )}
         </button>

         <div className="flex justify-center mt-3">
              <button
                type="button"
                onClick={() => navigate("/forgot-password")}
                className="text-xm font-bold mt-2 w-full px-3 py-3 rounded-3xl transition hover:bg-gray-100"
              >
                Forgotten password?
              </button>
         </div>
             
         <p 
          onClick={() => navigate("/register")}
          className="text-1xl cursor-pointer text-red-500 border-2 font-bold border-red-500 
          rounded-4xl p-5 text-center mt-20">
           Create new account
         </p>
      </form>
    </AuthLayout>
  )
}

export default LoginPage