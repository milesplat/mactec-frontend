import { useEffect, useState } from 'react';

import {
  ArrowLeft,
  MapPin,
  Settings,
  UserPlus,
  UserCheck,
  MessageCircle,
} from 'lucide-react';

import { useNavigate, useParams } from 'react-router-dom';

import toast from 'react-hot-toast';

import api from '../lib/axios';

import useAuthStore from '../store/useAuthStore';

import Avatar from '../components/Avatar';

import PostCard from '../features/posts/PostCard';

import MediaViewer from '../components/MediaViewer/MediaViewer';


function ProfilePage() {
  const { id } = useParams();

  const navigate = useNavigate();

  const user = useAuthStore((state) => state.user);

  const [profile, setProfile] = useState(null);

  const [posts, setPosts] = useState([]);

  const [loadingProfile, setLoadingProfile] = useState(true);

  const [loadingPosts, setLoadingPosts] = useState(true);

  const [followLoading, setFollowLoading] = useState(false);

  const [isFeedMuted, setIsFeedMuted] = useState(true);

  const [showProfilePicture, setShowProfilePicture] = useState(false);

  const currentUserId = user?._id || user?.id;

  const isOwnProfile =
    currentUserId && String(currentUserId) === String(id);


  /*
   * -----------------------------------------
   * PROFILE CACHE HELPERS
   * -----------------------------------------
   */

  const getProfileCacheKey = (userId) => {
    if (!userId) {
      return null;
    }

    return `profile:${userId}`;
  };

  const getPostsCacheKey = (userId) => {
    if (!userId) {
      return null;
    }

    return `profilePosts:${userId}`;
  };

  const loadCachedProfile = (userId) => {
    const cacheKey = getProfileCacheKey(userId);

    if (!cacheKey) {
      return null;
    }

    try {
      const cachedProfile = localStorage.getItem(cacheKey);

      if (!cachedProfile) {
        return null;
      }

      const parsedProfile = JSON.parse(cachedProfile);

      if (!parsedProfile || typeof parsedProfile !== 'object') {
        localStorage.removeItem(cacheKey);
        return null;
      }

      return parsedProfile;
    } catch (error) {
      console.error('Failed to load cached profile:', error);

      localStorage.removeItem(cacheKey);

      return null;
    }
  };

  const saveProfileToCache = (userId, profileData) => {
    const cacheKey = getProfileCacheKey(userId);

    if (!cacheKey || !profileData) {
      return;
    }

    try {
      localStorage.setItem(cacheKey, JSON.stringify(profileData));
    } catch (error) {
      console.error('Failed to cache profile:', error);
    }
  };

  const loadCachedPosts = (userId) => {
    const cacheKey = getPostsCacheKey(userId);

    if (!cacheKey) {
      return null;
    }

    try {
      const cachedPosts = localStorage.getItem(cacheKey);

      if (!cachedPosts) {
        return null;
      }

      const parsedPosts = JSON.parse(cachedPosts);

      if (!Array.isArray(parsedPosts)) {
        localStorage.removeItem(cacheKey);
        return null;
      }

      return parsedPosts;
    } catch (error) {
      console.error('Failed to load cached profile posts:', error);

      localStorage.removeItem(cacheKey);

      return null;
    }
  };

  const savePostsToCache = (userId, postsData) => {
    const cacheKey = getPostsCacheKey(userId);

    if (!cacheKey || !Array.isArray(postsData)) {
      return;
    }

    try {
      localStorage.setItem(cacheKey, JSON.stringify(postsData));
    } catch (error) {
      console.error('Failed to cache profile posts:', error);
    }
  };


  /*
   * -----------------------------------------
   * FETCH PROFILE
   * -----------------------------------------
   */

  useEffect(() => {
    if (!id) {
      return;
    }

    const cachedProfile = loadCachedProfile(id);

    /*
     * -----------------------------------------
     * SHOW CACHE IMMEDIATELY
     * -----------------------------------------
     */

    if (cachedProfile) {
      setProfile(cachedProfile);
      setLoadingProfile(false);
    } else {
      /*
       * No cache.
       *
       * The page itself can still render its
       * shell while the profile is loading.
       */
      setProfile(null);
      setLoadingProfile(true);
    }

    /*
     * -----------------------------------------
     * FETCH FRESH PROFILE IN BACKGROUND
     * -----------------------------------------
     */

    const fetchProfile = async () => {
      try {
        const res = await api.get(`/auth/profile/${id}`);

        const freshProfile = res.data.user;

        setProfile(freshProfile);

        saveProfileToCache(id, freshProfile);
      } catch (error) {
        console.error(error);

        /*
         * Only show an error when there was
         * no cached profile available.
         */
        if (!cachedProfile) {
          toast.error(
            error?.response?.data?.message ||
              'Failed to fetch profile'
          );
        }
      } finally {
        setLoadingProfile(false);
      }
    };

    fetchProfile();
  }, [id]);


  /*
   * -----------------------------------------
   * FETCH USER POSTS
   * -----------------------------------------
   */

  useEffect(() => {
    if (!id) {
      return;
    }

    const cachedPosts = loadCachedPosts(id);

    /*
     * -----------------------------------------
     * SHOW CACHE IMMEDIATELY
     * -----------------------------------------
     */

    if (cachedPosts && cachedPosts.length > 0) {
      setPosts(cachedPosts);
      setLoadingPosts(false);
    } else {
      setPosts([]);
      setLoadingPosts(true);
    }

    /*
     * -----------------------------------------
     * FETCH FRESH POSTS IN BACKGROUND
     * -----------------------------------------
     */

    const fetchUserPosts = async () => {
      try {
        const res = await api.get(`/posts/user/${id}`);

        const freshPosts = res.data.posts || [];

        setPosts(freshPosts);

        savePostsToCache(id, freshPosts);
      } catch (error) {
        console.error(error);

        /*
         * Only show an error when there was
         * no cached posts available.
         */
        if (!cachedPosts || cachedPosts.length === 0) {
          toast.error(
            error?.response?.data?.message ||
              'Failed to fetch posts'
          );
        }
      } finally {
        setLoadingPosts(false);
      }
    };

    fetchUserPosts();
  }, [id]);


  /*
   * -----------------------------------------
   * FOLLOW / UNFOLLOW
   * -----------------------------------------
   */

  const handleFollow = async () => {
    if (!user) {
      toast.error('Please login to follow users');

      navigate('/login');

      return;
    }

    try {
      setFollowLoading(true);

      const res = await api.put(`/auth/follow/${id}`);

      setProfile((prev) => {
        if (!prev) return prev;

        const isNowFollowing =
          res.data.message === 'User followed';

        const updatedProfile = {
          ...prev,

          followers: isNowFollowing
            ? [...(prev.followers || []), currentUserId]
            : (prev.followers || []).filter(
                (follower) =>
                  String(follower?._id || follower) !==
                  String(currentUserId)
              ),
        };

        /*
         * Keep cached profile synchronized with
         * the optimistic follow/unfollow update.
         */
        saveProfileToCache(id, updatedProfile);

        return updatedProfile;
      });
    } catch (error) {
      console.error(error);

      toast.error(
        error?.response?.data?.message ||
          'Failed to update follow'
      );
    } finally {
      setFollowLoading(false);
    }
  };


  /*
   * -----------------------------------------
   * MESSAGE
   * -----------------------------------------
   */

  const handleMessage = () => {
    if (!user) {
      toast.error('Please login to message users');

      navigate('/login');

      return;
    }

    navigate(`/messages?user=${profile._id}`, {
      state: {
        user: profile,
      },
    });
  };


  /*
   * -----------------------------------------
   * DELETE POST
   * -----------------------------------------
   */

  const handlePostDeleted = (postId) => {
    setPosts((prev) => {
      const updatedPosts = prev.filter(
        (post) => post._id !== postId
      );

      savePostsToCache(id, updatedPosts);

      return updatedPosts;
    });
  };


  /*
   * -----------------------------------------
   * PROFILE SKELETON
   * -----------------------------------------
   */

  const ProfileSkeleton = () => {
    return (
      <div className="mx-auto w-full max-w-5xl min-w-0 overflow-x-hidden animate-pulse">

        {/* Mobile header */}
        <div className="flex h-12 items-center px-4 md:hidden">
          <div className="h-9 w-9 rounded-full bg-gray-200 dark:bg-neutral-800" />
        </div>

        {/* Profile header */}
        <div className="border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-black">
          <div className="px-4 pb-5 pt-5">

            <div className="h-28 w-28 rounded-full bg-gray-200 dark:bg-neutral-800 md:h-32 md:w-32" />

            <div className="mt-4 flex justify-end">
              <div className="h-10 w-32 rounded-full bg-gray-200 dark:bg-neutral-800" />
            </div>

            <div className="mt-3 h-7 w-48 rounded bg-gray-200 dark:bg-neutral-800" />

            <div className="mt-2 h-4 w-24 rounded bg-gray-200 dark:bg-neutral-800" />

            <div className="mt-4 h-4 w-3/4 rounded bg-gray-200 dark:bg-neutral-800" />

            <div className="mt-4 h-4 w-40 rounded bg-gray-200 dark:bg-neutral-800" />

            <div className="mt-5 h-5 w-56 rounded bg-gray-200 dark:bg-neutral-800" />

          </div>
        </div>

        {/* Posts header */}
        <div className="border-b border-gray-200 px-4 py-4 dark:border-gray-800">
          <div className="h-6 w-20 rounded bg-gray-200 dark:bg-neutral-800" />
        </div>

        {/* Posts skeleton */}
        {[1, 2].map((item) => (
          <div
            key={item}
            className="border-b border-gray-200 px-4 py-4 dark:border-gray-800"
          >
            <div className="mb-3 flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-gray-200 dark:bg-neutral-800" />

              <div className="flex-1">
                <div className="mb-2 h-3 w-32 rounded bg-gray-200 dark:bg-neutral-800" />
                <div className="h-2 w-20 rounded bg-gray-200 dark:bg-neutral-800" />
              </div>
            </div>

            <div className="mb-3 h-3 w-3/4 rounded bg-gray-200 dark:bg-neutral-800" />

            <div className="h-64 w-full rounded-xl bg-gray-200 dark:bg-neutral-800" />
          </div>
        ))}
      </div>
    );
  };


  /*
   * -----------------------------------------
   * INITIAL LOADING
   * -----------------------------------------
   *
   * Only show the full skeleton when there
   * is absolutely no cached profile.
   */

  if (loadingProfile && !profile) {
    return <ProfileSkeleton />;
  }


  /*
   * -----------------------------------------
   * PROFILE NOT FOUND
   * -----------------------------------------
   */

  if (!profile) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-10 text-center">
        <h1 className="text-xl font-semibold">
          Profile not found
        </h1>

        <button
          onClick={() => navigate('/')}
          className="mt-4 rounded-full bg-red-600 px-5 py-2 font-medium text-white"
        >
          Go Home
        </button>
      </div>
    );
  }


  const followersCount = profile.followers?.length || 0;

  const followingCount = profile.following?.length || 0;

  const isFollowing =
    profile.followers?.some(
      (follower) =>
        String(follower?._id || follower) ===
        String(currentUserId)
    ) || false;

  const fullName = [
    profile.firstName,
    profile.otherName,
    profile.lastName,
  ]
    .filter(Boolean)
    .join(' ');

  const locationLabel = profile.location?.name || '';


  return (
    <div className="mx-auto w-full max-w-5xl min-w-0 overflow-x-hidden">

      {/* =========================================
          MOBILE HEADER
          ========================================= */}

      <div className="flex h-12 items-center px-4 md:hidden">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="flex h-9 w-9 items-center justify-center rounded-full text-gray-700 transition hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-neutral-900"
          aria-label="Go back"
        >
          <ArrowLeft size={24} />
        </button>
      </div>


      <div className="border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-black" />


      {/* =========================================
          PROFILE HEADER
          ========================================= */}

      <div className="border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-black">

        <div className="px-4 pb-5 pt-5">

          {/* Profile picture */}

          <div>
            <Avatar
              src={profile.profilePicture}
              alt={fullName}
              size="xl"
              onClick={() => {
                if (profile.profilePicture) {
                  setShowProfilePicture(true);
                }
              }}
              className="h-28 w-28 border-4 border-white md:h-32 md:w-32 dark:border-black"
            />
          </div>


          {/* Action button */}

          <div className="mt-3 flex flex-wrap justify-end gap-2">

            {isOwnProfile ? (
              <button
                onClick={() => navigate('/edit-profile')}
                className="flex items-center gap-2 rounded-full border border-gray-300 px-5 py-2 font-semibold hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800"
              >
                <Settings size={17} />

                Edit Profile
              </button>
            ) : (
              <>
                <button
                  onClick={handleMessage}
                  className="mr-2 flex items-center gap-2 rounded-full border border-gray-300 px-5 py-2 font-semibold hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800"
                >
                  <MessageCircle size={17} />

                  Message
                </button>

                <button
                  onClick={handleFollow}
                  disabled={followLoading}
                  className="flex items-center gap-2 rounded-full bg-red-600 px-5 py-2 font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isFollowing ? (
                    <>
                      <UserCheck size={17} />

                      Following
                    </>
                  ) : (
                    <>
                      <UserPlus size={17} />

                      Follow
                    </>
                  )}
                </button>
              </>
            )}

          </div>


          {/* Name */}

          <div className="mt-2">
            <h1 className="text-2xl font-bold">
              {fullName}
            </h1>

            {profile.role && (
              <p className="mt-1 text-sm text-gray-500">
                {profile.role}
              </p>
            )}
          </div>


          {/* Bio */}

          {profile.bio && (
            <p className="mt-4 leading-relaxed break-words whitespace-pre-wrap">
              {profile.bio}
            </p>
          )}


          {/* Location */}

          {locationLabel && (
            <div className="mt-4 flex items-center gap-1 text-sm text-gray-500">
              <MapPin size={17} />

              {locationLabel}
            </div>
          )}


          {/* Followers / Following */}

          <div className="mt-5 flex gap-6">

            <button
              onClick={() =>
                navigate(`/profile/${id}/followers`)
              }
              className="text-left"
            >
              <span className="font-bold">
                {followersCount}
              </span>{' '}
              <span className="text-gray-500">
                Followers
              </span>
            </button>


            <button
              onClick={() =>
                navigate(`/profile/${id}/following`)
              }
              className="text-left"
            >
              <span className="font-bold">
                {followingCount}
              </span>{' '}
              <span className="text-gray-500">
                Following
              </span>
            </button>

          </div>

        </div>

      </div>


      {/* =========================================
          POSTS
          ========================================= */}

      <div>

        <div className="border-b border-gray-200 px-4 py-4 dark:border-gray-800">
          <h2 className="text-lg font-bold">
            Posts
          </h2>
        </div>


        {loadingPosts && posts.length === 0 ? (
          <>
            {[1, 2].map((item) => (
              <div
                key={item}
                className="animate-pulse border-b border-gray-200 px-4 py-4 dark:border-gray-800"
              >
                <div className="mb-3 flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-gray-200 dark:bg-neutral-800" />

                  <div className="flex-1">
                    <div className="mb-2 h-3 w-32 rounded bg-gray-200 dark:bg-neutral-800" />

                    <div className="h-2 w-20 rounded bg-gray-200 dark:bg-neutral-800" />
                  </div>
                </div>

                <div className="mb-3 h-3 w-3/4 rounded bg-gray-200 dark:bg-neutral-800" />

                <div className="h-64 w-full rounded-xl bg-gray-200 dark:bg-neutral-800" />
              </div>
            ))}
          </>
        ) : posts.length === 0 ? (
          <div className="px-4 py-16 text-center text-gray-500">

            <p className="text-lg font-medium">
              No posts yet
            </p>

            <p className="mt-1 text-sm">
              {isOwnProfile
                ? 'Your posts will appear here.'
                : 'This user has not posted anything yet.'}
            </p>

          </div>
        ) : (
          <div className="min-w-0">

            {posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                isFeedMuted={isFeedMuted}
                setIsFeedMuted={setIsFeedMuted}
                onPostDeleted={handlePostDeleted}
              />
            ))}

          </div>
        )}

      </div>


      {/* =========================================
          PROFILE PICTURE VIEWER
          ========================================= */}

      <MediaViewer
        isOpen={showProfilePicture}
        onClose={() => setShowProfilePicture(false)}
        media={
          profile.profilePicture
            ? [
                {
                  type: 'image',
                  url: profile.profilePicture,
                },
              ]
            : []
        }
      />

    </div>
  );
}


export default ProfilePage;