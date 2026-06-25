import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import AuthLayout from "../layouts/AuthLayout";
import api from "../lib/axios";

function ResetPasswordPage() {

  const { token } = useParams();
  const navigate = useNavigate();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleReset = async (e) => {
    e.preventDefault();

    if (!newPassword || !confirmPassword) {
      toast.error("Please fill all fields");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    try {
      setLoading(true);

      await api.post("/auth/reset-password", {
        token,
        newPassword,
      });

      toast.success("Password reset successful");

      navigate("/login");

    } catch (error) {
      console.log(error);

      toast.error(
        error?.response?.data?.message ||
        "Reset failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout className="min-h-screen flex items-center justify-center bg-gray-50 px-4">

      <form
        onSubmit={handleReset}
        className="w-full max-w-md md:max-w-2xl bg-white p-6 rounded-xl shadow"
      >

        <h2 className="text-3xl md:hidden font-bold mb-25 text-red-600 text-center">
          Mactec
        </h2>

        <h1 className="text-2xl font-medium mb-6 text-center">
          Reset Password
        </h1>

        <input
          type="password"
          placeholder="New password"
          className="w-full border-2 rounded-xl border-gray-300 p-6 mb-4 outline-none"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
        />

        <input
          type="password"
          placeholder="Confirm password"
          className="w-full border-2 rounded-xl border-gray-300 p-6 mb-4 outline-none"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />

        <button
          disabled={loading}
          className="w-full font-bold text-xl mt-5 rounded-3xl bg-red-600 text-white p-3 
          flex items-center justify-center"
        >
          {loading ? (
            <div className="size-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            "Reset Password"
          )}
        </button>

      </form>

    </AuthLayout>
  );
}

export default ResetPasswordPage;