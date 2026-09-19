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
       */

      if (authUser?.location?.countryCode) {
        try {
          const params = new URLSearchParams();

          params.set('countryCode', authUser.location.countryCode);

          if (authUser.location.stateCode) {
            params.set('stateCode', authUser.location.stateCode);
          }

          const res = await api.get(`/locations/by-codes?${params.toString()}`);

          setFeedLocation(res.data.data);

          /*
           * Registered users do NOT get the
           * guest location modal.
           */
          setShowLocationPicker(false);

          return;
        } catch (error) {
          console.error('Failed to load user location:', error);

          setFeedLocation({
            countryCode: authUser.location.countryCode,

            stateCode: authUser.location.stateCode || null,

            name: 'Select location',
          });

          return;
        }
      }

      /*
       * =========================================
       * GUEST USER
       * =========================================
       */

      const savedLocation = localStorage.getItem('guestFeedLocation');

      /*
       * Guest already selected a location before.
       */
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
       *
       * BRAND NEW GUEST
       *
       *
       * No account + no saved location.
       *
       * Force them to choose a location.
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

      try {
        const params = new URLSearchParams();

        params.set('countryCode', feedLocation.countryCode);

        if (feedLocation.stateCode) {
          params.set('stateCode', feedLocation.stateCode);
        }

        const res = await api.get(`/posts?${params.toString()}`, {
          withCredentials: true,
        });

        setPosts(res.data.posts);
      } catch (error) {
        console.error('Failed to fetch posts:', error);
      }
    };

    fetchPosts();
  }, [feedLocation]);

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
     * Save guest location in browser.
     *
     * This does NOT change the registered user's
     * profile/default location.
     */
     
    localStorage.setItem('homeFeedLocation', JSON.stringify(newLocation));

    setShowLocationPicker(false);
  };

  /*
   * -----------------------------------------
   * POST CREATED
   * -----------------------------------------
   */

  const handlePostCreated = (newPost) => {
    /*
     * Only add the new post if it belongs to the
     * currently active feed location.
     */

    const matchesCountry = newPost.location?.countryCode === feedLocation?.countryCode;

    const matchesState = !feedLocation?.stateCode || newPost.location?.stateCode === feedLocation.stateCode;

    if (matchesCountry && matchesState) {
      setPosts((currentPosts) => [newPost, ...currentPosts]);
    }
  };

  /*
   * -----------------------------------------
   * POST DELETED
   * -----------------------------------------
   */

  const handlePostDeleted = (postId) => {
    setPosts((currentPosts) => currentPosts.filter((post) => post._id !== postId));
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

            <span className="font-medium">{feedLocation?.name || 'Select location'}</span>
          </div>

          <span className="mb-2 text-gray-400">⌄</span>
        </button>
      </div>

      {/* =====================================
          DESKTOP COMPOSER
      ===================================== */}

      <div className="hidden md:block">
        <PostComposer onOpenComposer={openComposer} onFilesSelected={openWithMedia} />
      </div>

      {/* =====================================
          CREATE POST MODAL
      ===================================== */}

      <CreatePostModal onPostCreated={handlePostCreated} />

      {/* =====================================
          FEED POSTS
      ===================================== */}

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
