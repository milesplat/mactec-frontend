import { useEffect, useState } from 'react';
import { ArrowLeft, UserCheck, UserPlus } from 'lucide-react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';

import api from '../lib/axios';
import useAuthStore from '../store/useAuthStore';
import Avatar from '../components/Avatar';

function FollowersFollowingPage() {
  const { id, type } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const currentUser = useAuthStore((state) => state.user);

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [followLoading, setFollowLoading] = useState({});
  const [currentUserProfile, setCurrentUserProfile] = useState(null);

  const currentUserId = currentUser?._id || currentUser?.id;

  const isFollowersPage = location.pathname.endsWith('/followers');
  const title = isFollowersPage ? 'Followers' : 'Following';

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);

        const res = await api.get(`/auth/profile/${id}`);

        const userProfile = res.data.user;

        setProfile({
          ...userProfile,
          followers: userProfile.followers || [],
          following: userProfile.following || [],
        });
      } catch (error) {
        console.error(error);
        toast.error(error?.response?.data?.message || 'Failed to load users');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchProfile();
    }
  }, [id]);

  useEffect(() => {
    const fetchCurrentUserProfile = async () => {
      if (!currentUser) return;

      try {
        const res = await api.get('/auth/me');
        setCurrentUserProfile(res.data.user);
      } catch (error) {
        console.error(error);
      }
    };

    fetchCurrentUserProfile();
  }, [currentUser]);

  const users = isFollowersPage ? profile?.followers || [] : profile?.following || [];

  const handleFollow = async (userId) => {
    if (!currentUser) {
      toast.error('Please login to follow users');
      navigate('/login');
      return;
    }

    if (String(userId) === String(currentUserId)) {
      return;
    }

    try {
      setFollowLoading((prev) => ({
        ...prev,
        [userId]: true,
      }));

      const res = await api.put(`/auth/follow/${userId}`);

      const isNowFollowing = res.data.message === 'User followed';

      setProfile((prev) => {
        if (!prev) return prev;

        const updateList = (list) => {
          return list.map((person) => {
            if (String(person._id) !== String(userId)) {
              return person;
            }

            const followers = person.followers || [];

            return {
              ...person,
              followers: isNowFollowing
                ? [...followers, currentUserId]
                : followers.filter((follower) => String(follower?._id || follower) !== String(currentUserId)),
            };
          });
        };

        return {
          ...prev,
          followers: updateList(prev.followers || []),
          following: updateList(prev.following || []),
        };
      });
    } catch (error) {
      console.error(error);
      toast.error(error?.response?.data?.message || 'Failed to update follow');
    } finally {
      setFollowLoading((prev) => ({
        ...prev,
        [userId]: false,
      }));
    }
  };

  const isFollowing = (person) => {
    // Following page:
    // everyone listed is already followed by the profile owner.
    if (!isFollowersPage) {
      return true;
    }

    // Followers page:
    // check whether the logged-in user follows this person.
    return (
      currentUserProfile?.following?.some((following) => String(following?._id || following) === String(person._id)) ||
      false
    );
  };

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-6">
        <div className="py-10 text-center text-gray-500">Loading...</div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-6">
        <button onClick={() => navigate(-1)} className="mb-6 flex items-center gap-2 text-sm font-medium">
          <ArrowLeft size={18} />
          Back
        </button>

        <p className="text-center text-gray-500">Profile not found.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-64px)] w-full max-w-2xl min-w-0 flex-col overflow-hidden bg-white dark:bg-black">
      {/* Header */}
      <div className="flex shrink-0 items-center border-b border-gray-200 px-4 py-4 dark:border-gray-800">
        <button
          onClick={() => navigate(-1)}
          className="mr-4 flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-gray-100 dark:hover:bg-neutral-900"
        >
          <ArrowLeft size={20} />
        </button>

        <h1 className="text-xl font-bold">{title}</h1>
      </div>

      {/* Scrollable list */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        {users.length === 0 ? (
          <div className="px-4 py-12 text-center text-gray-500">No {title.toLowerCase()} yet.</div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {users.map((person) => {
              const personId = person._id;
              const personName = [person.firstName, person.otherName, person.lastName].filter(Boolean).join(' ');

              const following = isFollowing(person);
              const isCurrentUser = String(personId) === String(currentUserId);

              return (
                <div key={personId} className="flex items-center gap-3 px-4 py-4">
                  <button
                    onClick={() => navigate(`/profile/${personId}`)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <Avatar src={person.profilePicture} alt={personName} size="md" />

                    <div className="min-w-0">
                      <p className="truncate font-semibold">{personName}</p>

                      {person.role && <p className="truncate text-sm text-gray-500">{person.role}</p>}
                    </div>
                  </button>

                  {!isCurrentUser && (
                    <button
                      onClick={() => handleFollow(personId)}
                      disabled={followLoading[personId]}
                      className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition ${
                        following
                          ? 'border border-gray-300 bg-white text-black hover:bg-gray-100 dark:border-gray-700 dark:bg-black dark:text-white dark:hover:bg-neutral-900'
                          : 'bg-black text-white hover:bg-gray-800 dark:bg-white dark:text-black dark:hover:bg-gray-200'
                      }`}
                    >
                      {following ? (
                        <>
                          <UserCheck size={16} />
                          Following
                        </>
                      ) : (
                        <>
                          <UserPlus size={16} />
                          Follow
                        </>
                      )}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default FollowersFollowingPage;
