import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import AuthLayout from "../layouts/AuthLayout";
import api from "../lib/axios";

function ForgotPasswordPage() {

  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email) {
      toast.error("Please enter your email");
      return;
    }

    try {
      setLoading(true);

      await api.post("/auth/forgot-password", {
        email,
      });

      toast.success("Reset link sent to your email");

      navigate("/login");

    } catch (error) {
      console.log(error);

      toast.error(
        error?.response?.data?.message ||
        "Failed to send reset link"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout className="min-h-screen flex items-center justify-center bg-gray-50 px-4">

      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md md:max-w-2xl bg-white p-6 rounded-xl shadow"
      >

        <h2 className="text-3xl md:hidden font-bold mb-25 text-red-600 text-center">
          Mactec
        </h2>

        <h1 className="text-2xl font-medium mb-6 text-center">
          Forgot Password
        </h1>

        <input
          type="email"
          placeholder="Enter your email"
          className="w-full border-2 rounded-xl border-gray-300 p-6 mb-4 outline-none"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <button
          disabled={loading}
          className="w-full font-bold text-xl mt-5 rounded-3xl bg-red-600 text-white p-3 
          flex items-center justify-center"
        >
          {loading ? (
            <div className="size-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            "Send Reset Link"
          )}
        </button>

        <p
          onClick={() => navigate("/login")}
          className="text-center text-red-500 font-bold mt-6 cursor-pointer"
        >
          Back to Login
        </p>

      </form>

    </AuthLayout>
  );
}

export default ForgotPasswordPage;