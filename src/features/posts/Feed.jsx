import { useEffect, useState } from 'react';

import PostComposer from './PostComposer';
import PostCard from './PostCard';
import api from '../../lib/axios';
import Card from '../../components/ui/Card';
import CreatePostModal from './CreatePostModal';
import usePostComposerStore from '../../store/usePostComposerStore';
import useAuthStore from '../../store/useAuthStore';
import LocationPickerModal from '../../components/LocationPickerModal';

function Feed() {
  const openComposer = usePostComposerStore((state) => state.openComposer);
  const openWithMedia = usePostComposerStore((state) => state.openWithMedia);
  const authUser = useAuthStore((state) => state.user);

  const [posts, setPosts] = useState([]);
  const [isFeedMuted, setIsFeedMuted] = useState(true);

  const [feedLocation, setFeedLocation] = useState(null);
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [loadingPosts, setLoadingPosts] = useState(false);
  const [postUpload, setPostUpload] = useState({
    active: false,
    progress: 0,
    status: 'uploading',
    label: '',
    error: '',
  });

  /*
   * -----------------------------------------
   * FEED CACHE
   * -----------------------------------------
   */

  const getFeedCacheKey = (location) => {
    if (!location?.countryCode) {
      return null;
    }

    return `homeFeedPosts:${location.countryCode}:${location.stateCode || 'all'}`;
  };

  const savePostsToCache = (location, postsToCache) => {
    const cacheKey = getFeedCacheKey(location);

    if (!cacheKey) {
      return;
    }

    try {
      localStorage.setItem(cacheKey, JSON.stringify(postsToCache));
    } catch (error) {
      console.error('Failed to cache home feed posts:', error);
    }
  };

  const loadPostsFromCache = (location) => {
    const cacheKey = getFeedCacheKey(location);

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
      console.error('Failed to read cached home feed posts:', error);

      if (cacheKey) {
        localStorage.removeItem(cacheKey);
      }

      return null;
    }
  };

  /*
   * -----------------------------------------
   * LOAD DEFAULT FEED LOCATION
   * -----------------------------------------
   */

  useEffect(() => {
    const loadFeedLocation = async () => {
      const savedFeedLocation = localStorage.getItem('homeFeedLocation');

      if (savedFeedLocation) {
        try {
          const parsedLocation = JSON.parse(savedFeedLocation);

          setFeedLocation(parsedLocation);
          setShowLocationPicker(false);

          return;
        } catch (error) {
          console.error('Invalid saved home feed location:', error);

          localStorage.removeItem('homeFeedLocation');
        }
      }

      /*
       * =========================================
       * REGISTERED USER
       * =========================================
       *
       * Start the feed immediately using the
       * location already available in authUser.
       *
       * The location-name lookup happens in the
       * background and does not block the feed.
       */

      if (authUser?.location?.countryCode) {
        const userLocation = {
          countryCode: authUser.location.countryCode,
          stateCode: authUser.location.stateCode || null,
          name: authUser.location.name || 'Select location',
        };

        setFeedLocation(userLocation);
        setShowLocationPicker(false);

        /*
         * Resolve the full location name in the
         * background without blocking the feed.
         */
        try {
          const params = new URLSearchParams();

          params.set('countryCode', authUser.location.countryCode);

          if (authUser.location.stateCode) {
            params.set('stateCode', authUser.location.stateCode);
          }

          const res = await api.get(`/locations/by-codes?${params.toString()}`);

          if (res.data.data) {
            setFeedLocation((currentLocation) => ({
              ...currentLocation,
              ...res.data.data,
            }));
          }
        } catch (error) {
          console.error('Failed to load user location:', error);
        }

        return;
      }

      /*
       * =========================================
       * GUEST USER
       * =========================================
       */

      const savedLocation = localStorage.getItem('guestFeedLocation');

      if (savedLocation) {
        try {
          const parsedLocation = JSON.parse(savedLocation);

          setFeedLocation(parsedLocation);
          setShowLocationPicker(false);

          return;
        } catch (error) {
          console.error('Invalid saved guest location:', error);

          localStorage.removeItem('guestFeedLocation');
        }
      }

      /*
       * BRAND NEW GUEST
       */

      setFeedLocation(null);
      setShowLocationPicker(true);
    };

    loadFeedLocation();
  }, [authUser]);

  /*
   * -----------------------------------------
   * FETCH POSTS
   * -----------------------------------------
   */

  useEffect(() => {
    const fetchPosts = async () => {
      if (!feedLocation?.countryCode) {
        return;
      }

      /*
       * -----------------------------------------
       * LOAD CACHE FIRST
       * -----------------------------------------
       */

      const cachedPosts = loadPostsFromCache(feedLocation);

      if (cachedPosts && cachedPosts.length > 0) {
        /*
         * Show cached content immediately.
         *
         * IMPORTANT:
         * We do NOT show a skeleton here.
         */
        setPosts(cachedPosts);
        setLoadingPosts(false);
      } else {
        /*
         * No cached data.
         *
         * Show the page shell immediately and
         * skeleton content while waiting.
         */
        setPosts([]);
        setLoadingPosts(true);
      }

      /*
       * -----------------------------------------
       * FETCH FRESH DATA IN BACKGROUND
       * -----------------------------------------
       */

      try {
        const params = new URLSearchParams();

        params.set('countryCode', feedLocation.countryCode);

        if (feedLocation.stateCode) {
          params.set('stateCode', feedLocation.stateCode);
        }

        const res = await api.get(`/posts?${params.toString()}`, {
          withCredentials: true,
        });

        const freshPosts = res.data.posts || [];

        setPosts(freshPosts);
        savePostsToCache(feedLocation, freshPosts);
      } catch (error) {
        console.error('Failed to fetch posts:', error);
      } finally {
        setLoadingPosts(false);
      }
    };

    fetchPosts();
  }, [feedLocation?.countryCode, feedLocation?.stateCode]);

  /*
   * -----------------------------------------
   * LOCATION SELECTED
   * -----------------------------------------
   */

  const handleLocationSelect = (location) => {
    const newLocation = {
      type: location.type,
      name: location.name,
      countryCode: location.countryCode,
      stateCode: location.stateCode || null,
      countryName: location.countryName || null,
    };

    setFeedLocation(newLocation);

    /*
     * Save selected feed location.
     */
    localStorage.setItem(
      'homeFeedLocation',
      JSON.stringify(newLocation)
    );

    setShowLocationPicker(false);
  };

  /*
   * -----------------------------------------
   * POST CREATED
   * -----------------------------------------
   */

  const handlePostUploadStateChange = (state) => {
  setPostUpload((current) => ({
    ...current,
    ...state,
  }));
};

  const handlePostCreated = (newPost) => {
    const matchesCountry =
      newPost.location?.countryCode === feedLocation?.countryCode;

    const matchesState =
      !feedLocation?.stateCode ||
      newPost.location?.stateCode === feedLocation.stateCode;

    if (matchesCountry && matchesState) {
      setPosts((currentPosts) => {
        const updatedPosts = [newPost, ...currentPosts];

        savePostsToCache(feedLocation, updatedPosts);

        return updatedPosts;
      });
    }
  };

  /*
   * -----------------------------------------
   * POST DELETED
   * -----------------------------------------
   */

  const handlePostDeleted = (postId) => {
    setPosts((currentPosts) => {
      const updatedPosts = currentPosts.filter(
        (post) => post._id !== postId
      );

      savePostsToCache(feedLocation, updatedPosts);

      return updatedPosts;
    });
  };

  /*
   * -----------------------------------------
   * SKELETON
   * -----------------------------------------
   */

  const FeedSkeleton = () => {
    return (
      <>
        {[1, 2, 3].map((item) => (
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
    );
  };

  return (
    <Card className="space-y-1 px-0">
      {/* =====================================
          FEED LOCATION
      ===================================== */}

      <div className="border-b border-gray-200 px-4 dark:border-gray-800">
        <button
          type="button"
          onClick={() => setShowLocationPicker(true)}
          className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition hover:bg-gray-100 md:mb-4 dark:hover:bg-neutral-900"
        >
          <div className="flex items-center gap-2">
            <span>📍</span>

            <span className="font-medium">
              {feedLocation?.name || 'Select location'}
            </span>
          </div>

          <span className="mb-2 text-gray-400">⌄</span>
        </button>
      </div>

      {/* =====================================
          DESKTOP COMPOSER
      ===================================== */}

      <div className="hidden md:block">
        <PostComposer
          onOpenComposer={openComposer}
          onFilesSelected={openWithMedia}
        />
      </div>

      {/* =====================================
          CREATE POST MODAL
      ===================================== */}

      <CreatePostModal onPostCreated={handlePostCreated}  onUploadStateChange={handlePostUploadStateChange}/>

      {postUpload.active && (
  <div className="border-b border-gray-200 px-4 py-3 dark:border-gray-800">
    <div className="mb-1 flex items-center justify-between text-xs">
      <span className="font-medium text-gray-600 dark:text-gray-300">
        {postUpload.label || 'Uploading media...'}
      </span>

      <span className="font-semibold text-gray-700 dark:text-gray-200">
        {postUpload.progress}%
      </span>
    </div>

    <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-800">
      <div
        className={`h-full transition-all duration-200 ${
          postUpload.status === 'failed'
            ? 'bg-red-600'
            : 'bg-red-600'
        }`}
        style={{
          width: `${postUpload.progress}%`,
        }}
      />
    </div>

    {postUpload.status === 'failed' && (
      <p className="mt-2 text-xs text-red-600">
        {postUpload.error || 'Failed to create post.'}
      </p>
    )}
  </div>
)}

      {/* =====================================
          FEED POSTS
      ===================================== */}

      {feedLocation && loadingPosts && posts.length === 0 && (
        <FeedSkeleton />
      )}

      {feedLocation &&
        posts.map((post) => (
          <PostCard
            key={post._id}
            post={post}
            isFeedMuted={isFeedMuted}
            setIsFeedMuted={setIsFeedMuted}
            onPostDeleted={handlePostDeleted}
          />
        ))}

      {/* =====================================
          LOCATION PICKER
      ===================================== */}

      <LocationPickerModal
        open={showLocationPicker}
        onClose={() => setShowLocationPicker(false)}
        onSelect={handleLocationSelect}
      />
    </Card>
  );
}

export default Feed;