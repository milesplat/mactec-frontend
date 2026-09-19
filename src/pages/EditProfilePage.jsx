
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Camera, ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

import api from '../lib/axios';
import useAuthStore from '../store/useAuthStore';
import Avatar from '../components/Avatar';
import LocationPickerModal from '../components/LocationPickerModal';

function EditProfilePage() {
  const navigate = useNavigate();

  const setUser = useAuthStore((state) => state.setUser);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [showLocationPicker, setShowLocationPicker] = useState(false);

  const [selectedImage, setSelectedImage] = useState(null);

  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    location: {
      name: '',
      countryCode: '',
      stateCode: null,
    },
    profilePicture: '',
    bio: '',
    dateOfBirth: '',
    gender: '',
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/auth/me');

        const profile = res.data.user;

        setFormData({
          location: {
            name: profile.location?.name || '',
            countryCode: profile.location?.countryCode || '',
            stateCode: profile.location?.stateCode || null,
          },
          profilePicture: profile.profilePicture || '',
          bio: profile.bio || '',
          dateOfBirth: profile.dateOfBirth
            ? new Date(profile.dateOfBirth).toISOString().split('T')[0]
            : '',
          gender: profile.gender || '',
        });
      } catch (error) {
        console.error(error);

        toast.error(
          error?.response?.data?.message || 'Failed to load profile'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    setSelectedImage(file);

    const previewUrl = URL.createObjectURL(file);

    setFormData((prev) => ({
      ...prev,
      profilePicture: previewUrl,
    }));

    e.target.value = '';
  };

  const uploadProfilePicture = async (file) => {
    const response = await api.get('/posts/media-upload-signature');

    const signatureData = response.data;

    const uploadUrl =
      `https://api.cloudinary.com/v1_1/${signatureData.cloudName}/image/upload`;

    const formData = new FormData();

    formData.append('file', file);
    formData.append('api_key', signatureData.apiKey);
    formData.append('timestamp', signatureData.timestamp);
    formData.append('signature', signatureData.signature);
    formData.append('folder', signatureData.folder);

    const uploadResponse = await fetch(uploadUrl, {
      method: 'POST',
      body: formData,
    });

    if (!uploadResponse.ok) {
      const errorText = await uploadResponse.text();

      throw new Error(
        `Cloudinary image upload failed: ${errorText}`
      );
    }

    const data = await uploadResponse.json();

    return data.secure_url;
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!formData.location?.countryCode) {
      toast.error('Please select a location');
      return;
    }

    if (!formData.dateOfBirth) {
      toast.error('Date of birth is required');
      return;
    }

    if (!formData.gender) {
      toast.error('Please select your gender');
      return;
    }

    try {
      setSaving(true);

      let profilePictureUrl = formData.profilePicture;

      if (selectedImage) {
        profilePictureUrl = await uploadProfilePicture(selectedImage);
      }

      const res = await api.put('/auth/update-profile', {
        location: formData.location,
        profilePicture: profilePictureUrl,
        bio: formData.bio,
        dateOfBirth: formData.dateOfBirth,
        gender: formData.gender,
      });

      setUser(res.data.user);

      setFormData((prev) => ({
        ...prev,
        profilePicture: profilePictureUrl,
      }));

      setSelectedImage(null);

      toast.success('Profile updated successfully');

      navigate(`/profile/${res.data.user._id || res.data.user.id}`);
    } catch (error) {
      console.error(error);

      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          'Failed to update profile'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-10">
        <p className="text-center text-gray-500">
          Loading profile...
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-6">
      <div className="mb-6 flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          <ArrowLeft size={20} />
        </button>

        <h1 className="text-2xl font-bold">Edit Profile</h1>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-black"
      >
        {/* Profile picture */}

        <div className="mb-8 flex flex-col items-center">
          <div className="relative">
            <Avatar
              src={formData.profilePicture}
              alt="Profile picture"
              size="xl"
              className="h-28 w-28"
            />

            <button
              type="button"
              onClick={handleImageClick}
              disabled={saving}
              className="absolute right-0 bottom-0 flex h-10 w-10 items-center justify-center rounded-full bg-red-600 text-white shadow hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Camera size={18} />
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              hidden
              onChange={handleImageChange}
            />
          </div>

          <p className="mt-3 text-sm text-gray-500">
            Change profile photo
          </p>
        </div>

        {/* Bio */}

        <div className="mb-5">
          <label className="mb-2 block text-sm font-semibold">
            Bio
          </label>

          <textarea
            value={formData.bio}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                bio: e.target.value,
              }))
            }
            placeholder="Tell people a little about yourself..."
            rows={4}
            maxLength={160}
            disabled={saving}
            className="w-full resize-none rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none transition focus:border-red-600 dark:border-gray-700 dark:bg-black"
          />
        </div>

        {/* Location */}

        <div className="mb-5">
          <label className="mb-2 block text-sm font-semibold">
            Location
          </label>

          <button
            type="button"
            onClick={() => setShowLocationPicker(true)}
            disabled={saving}
            className="flex w-full items-center justify-between rounded-xl border border-gray-300 bg-white px-4 py-3 text-left outline-none transition hover:bg-gray-50 dark:border-gray-700 dark:bg-black dark:hover:bg-gray-900"
          >
            <div className="flex items-center gap-2">
              <span>📍</span>

              <span
                className={
                  formData.location.name
                    ? ''
                    : 'text-gray-400'
                }
              >
                {formData.location.name || 'Select location'}
              </span>
            </div>

            <ChevronDown size={18} />
          </button>
        </div>

        {/* Date of birth */}

        <div className="mb-5">
          <label className="mb-2 block text-sm font-semibold">
            Date of birth
          </label>

          <input
            type="date"
            value={formData.dateOfBirth}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                dateOfBirth: e.target.value,
              }))
            }
            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none focus:border-red-600 dark:border-gray-700 dark:bg-black"
          />
        </div>

        {/* Gender */}

        <div className="mb-7">
          <label className="mb-2 block text-sm font-semibold">
            Gender
          </label>

          <select
            value={formData.gender}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                gender: e.target.value,
              }))
            }
            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none focus:border-red-600 dark:border-gray-700 dark:bg-black"
          >
            <option value="">Select gender</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
            <option value="prefer-not-to-say">
              Prefer not to say
            </option>
          </select>
        </div>

        {/* Save */}

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-full bg-red-600 px-5 py-3 font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>

      {/* Location Picker */}

      <LocationPickerModal
        open={showLocationPicker}
        onClose={() => setShowLocationPicker(false)}
        onSelect={(location) => {
          setFormData((prev) => ({
            ...prev,
            location: {
              name: location.name,
              countryCode: location.countryCode,
              stateCode:
                location.type === 'state'
                  ? location.stateCode
                  : null,
            },
          }));

          setShowLocationPicker(false);
        }}
      />
    </div>
  );
}

export default EditProfilePage;
