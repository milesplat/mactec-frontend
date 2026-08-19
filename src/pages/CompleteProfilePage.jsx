import { useState } from "react";
import { useNavigate } from "react-router-dom";
import useAuthStore from "../store/useAuthStore";
import toast from "react-hot-toast";
import api from "../lib/axios";
import LocationPickerModal from "../components/LocationPickerModal";

export default function CompleteProfilePage() {
  const [gender, setGender] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [location, setLocation] = useState(null);
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);

  const handleSubmit = async () => {
    if (!gender || !dateOfBirth || !location) {
      toast.error("All fields are required");
      return;
    }

    if (!location.countryCode) {
      toast.error("Please select a country");
      return;
    }

    try {
      setLoading(true);

      const res = await api.put("/auth/complete-profile", {
        gender,
        dateOfBirth,
        location: {
          name: location.name,
          countryCode: location.countryCode,
          stateCode: location.stateCode || null,
        },
      });

      setUser(res.data.user);

      toast.success("Profile completed");

      navigate("/");
    } catch (error) {
      console.log(error);

      toast.error(
        error?.response?.data?.message ||
          "Failed to complete profile"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow md:max-w-2xl">
        <h1 className="mb-8 text-center text-2xl font-medium">
          Complete Your Profile
        </h1>

        {/* Gender */}
        <select
          value={gender}
          onChange={(e) => setGender(e.target.value)}
          className="mb-5 w-full rounded-xl border-2 border-gray-300 p-4 outline-none"
        >
          <option value="">Select Gender</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
        </select>

        {/* Date of birth */}
        <input
          type="date"
          value={dateOfBirth}
          onChange={(e) => setDateOfBirth(e.target.value)}
          className="mb-5 w-full rounded-xl border-2 border-gray-300 p-4 outline-none"
        />

        {/* Location */}
        <button
          type="button"
          onClick={() => setShowLocationPicker(true)}
          className="mb-8 flex w-full items-center justify-between rounded-xl border-2 border-gray-300 p-4 text-left outline-none"
        >
          <div className="flex items-center gap-2">
            <span>📍</span>

            <span
              className={
                location
                  ? "text-gray-900"
                  : "text-gray-400"
              }
            >
              {location
                ? location.name
                : "Select your location"}
            </span>
          </div>

          <span className="text-gray-400">⌄</span>
        </button>

        {/* Complete Profile */}
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="flex w-full items-center justify-center rounded-3xl bg-red-600 p-4 font-bold text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <div className="size-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
          ) : (
            "Complete Profile"
          )}
        </button>
      </div>

      {/* Existing location system */}
      <LocationPickerModal
        open={showLocationPicker}
        onClose={() => setShowLocationPicker(false)}
        onSelect={(selectedLocation) => {
          setLocation(selectedLocation);
          setShowLocationPicker(false);
        }}
      />
    </div>
  );
}