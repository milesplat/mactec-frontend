import { useState } from "react"
import { useNavigate } from "react-router-dom";
import useAuthStore from "../store/useAuthStore";
import toast from "react-hot-toast";
import api from "../lib/axios";

export default function CompleteProfilePage() {
    const [gender, setGender] = useState("");
    const [dateOfBirth, setDateOfBirth] = useState("");
    const [location, setLocation] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const user = useAuthStore((state) => state.user);
    const setUser = useAuthStore((state) => state.setUser);
    
    const handleSubmit = async () => {

        if (!gender || !dateOfBirth || !location) {
            toast.error( "All fields are required" );
            return;
        }

        try {
            setLoading(true);
            const res = await api.put("/auth/complete-profile",
            {
                gender,
                dateOfBirth,
                location,
            }
            );

            setUser(res.data.user);

            toast.success( "Profile completed" );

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
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-white w-full max-w-md md:max-w-2xl rounded-xl shadow p-6">
            <h1 className="text-2xl font-medium text-center mb-8">
                Complete Your Profile
            </h1>

            {/* Gender */}
            <select
             value={gender}
             onChange={(e) => setGender(e.target.value)}
             className="w-full border-2 border-gray-300 rounded-xl p-4 mb-5 outline-none"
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
              className="w-full border-2 border-gray-300 rounded-xl p-4 mb-5 outline-none"
              />

              {/* Location */}
              <input 
               type="text"
               placeholder="Location"
               value={location}
               onChange={(e) => setLocation(e.target.value)}
               className="w-full border-2 border-gray-300 rounded-xl p-4 mb-8 outline-none"
               />

              <button
                onClick={handleSubmit}
                disabled={loading}
                className="w-full bg-red-600 text-white rounded-3xl p-4 font-bold flex 
                items-center justify-center"
                >
                {loading ? (
                 <div className="size-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                    "Complete Profile"
                )}
                </button>
        </div>
    </div>
  )
}
