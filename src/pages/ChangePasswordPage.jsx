import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../lib/axios";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";

function ChangePasswordPage() {

  const navigate = useNavigate();

  const [oldPassword, setOldPassword] = useState("");

  const [newPassword, setNewPassword] = useState("");

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {

    e.preventDefault();

    if (!oldPassword || !newPassword) {
      return toast.error("All fields are required");
    }

    try {

      setLoading(true);

      await api.put("/auth/change-password", {
        oldPassword,
        newPassword,
      });

      toast.success("Password changed successfully");

      navigate("/account-settings");

    } catch (error) {

      console.log(error);

      toast.error(
        error?.response?.data?.message ||
        "Failed to change password"
      );

    } finally {

      setLoading(false);

    }

  };

  return (
    <Card className="max-w-3xl mx-auto px-4 py-6">

      <h1 className="text-3xl font-bold mb-8">
        Change Password
      </h1>

      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >

        <Input
          type="password"
          placeholder="Current Password"
          value={oldPassword}
          onChange={(e) =>
            setOldPassword(e.target.value)
          }
          className="w-full bg-white rounded-xl shadow p-4 outline-none"
        />

        <Input
          type="password"
          placeholder="New Password"
          value={newPassword}
          onChange={(e) =>
            setNewPassword(e.target.value)
          }
          className="w-full bg-white rounded-xl shadow p-4 outline-none"
        />

        <Button
          disabled={loading}
          className="w-full bg-red-600 text-white rounded-3xl p-4 font-bold flex justify-center"
        >
          {loading ? (
            <div className="size-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            "Save"
          )}
        </Button>

      </form>

    </Card>
  );
}

export default ChangePasswordPage;