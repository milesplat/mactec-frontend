import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import AuthLayout from "../layouts/AuthLayout";
import useAuthStore from "../store/useAuthStore";
import api from "../lib/axios";

function Register() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();

    if (!name || !email || !password) {
      toast.error("All fields are required");
      return;
    }

    try {
      setLoading(true);

      const res = await api.post(
        "/auth/register",
        {
          name,
          email,
          password,
        }
      );

      const { token, user } = res.data;

      // Zustand
      setAuth(user, token);

      // localStorage
      localStorage.setItem("token", token);

      toast.success("Account created successfully");

      navigate("/complete-profile");
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Registration failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <form
        onSubmit={handleRegister}
        className="w-full max-w-md md:max-w-2xl bg-white p-6 rounded-xl shadow"
      >
        <h1 className="text-2xl font-medium text-center mb-6">
          Create Account
        </h1>

        <input
          type="text"
          placeholder="Name"
          className="w-full border p-6 border-gray-300 rounded-2xl mb-4 outline-none"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          type="email"
          placeholder="Email"
          className="w-full border p-6 border-gray-300 rounded-2xl mb-4 outline-none"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          className="w-full border p-6 border-gray-300 rounded-2xl mb-5 outline-none"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          disabled={loading}
          className="w-full bg-red-600 mt-5 font-bold text-xl text-white p-3 rounded-4xl 
          flex justify-center items-center"
        >
          {loading ? (
            <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            "Register"
          )}
        </button>

        <p className="text-xl font-medium text-center mt-8">
          Already have an account?{" "}
          <span
            onClick={() => navigate("/login")}
            className="text-red-600 cursor-pointer"
          >
            Login
          </span>
        </p>
      </form>
    </AuthLayout>
  );
}

export default Register;