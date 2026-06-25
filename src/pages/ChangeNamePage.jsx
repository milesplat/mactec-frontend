import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../lib/axios";
import useAuthStore from "../store/useAuthStore";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";

function ChangeNamePage() {

  const navigate = useNavigate();

  const user = useAuthStore((state) => state.user);

  const setUser = useAuthStore((state) => state.setUser);

  const [name, setName] = useState(user?.name || "");

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {

    e.preventDefault();

    if (!name.trim()) {
      return toast.error("Name is required");
    }

    try {

      setLoading(true);

      const res = await api.put("/auth/change-name",
        { name }
      );

      setUser(res.data.user);

      toast.success("Name updated successfully");

      navigate("/account-settings");

    } catch (error) {

      console.log(error);

      toast.error(
        error?.response?.data?.message ||
        "Failed to update name"
      );

    } finally {

      setLoading(false);

    }

  };
  

  return (
    <Card className="max-w-3xl mx-auto px-4 py-6">

      <h1 className="text-3xl font-bold mb-8">
        Change Name
      </h1>

      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >

        <Input
          type="text"
          value={name}
          onChange={(e) =>
            setName(e.target.value)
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

export default ChangeNamePage;