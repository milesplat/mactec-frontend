import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Search as SearchIcon, Users, FileText, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

import api from '../lib/axios';
import Avatar from '../components/Avatar';
import PostCard from '../features/posts/PostCard';
import LocationPickerModal from '../components/LocationPickerModal';

function SearchPage() {
  const [query, setQuery] = useState('');
  const [searchLocation, setSearchLocation] = useState(null);
  const [showLocationPicker, setShowLocationPicker] = useState(false);

  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);

  const [loadingUsers, setLoadingUsers] = useState(false);
  const [loadingPosts, setLoadingPosts] = useState(false);

  const [hasSearchedUsers, setHasSearchedUsers] = useState(false);
  const [hasSearchedPosts, setHasSearchedPosts] = useState(false);

  const [isFeedMuted, setIsFeedMuted] = useState(true);

  const navigate = useNavigate();

  /*
   * -----------------------------------------
   * SEARCH CACHE
   * -----------------------------------------
   */

  const getSearchCacheKey = (type, searchQuery, location) => {
    if (!location?.countryCode) {
      return null;
    }

    const normalizedQuery = searchQuery.trim().toLowerCase();

    return `search:${type}:${normalizedQuery}:${location.countryCode}:${location.stateCode || 'all'}`;
  };

  const loadSearchCache = (type, searchQuery, location) => {
    const cacheKey = getSearchCacheKey(type, searchQuery, location);

    if (!cacheKey) {
      return null;
    }

    try {
      const cachedData = localStorage.getItem(cacheKey);

      if (!cachedData) {
        return null;
      }

      const parsedData = JSON.parse(cachedData);

      if (!Array.isArray(parsedData)) {
        localStorage.removeItem(cacheKey);
        return null;
      }

      return parsedData;
    } catch (error) {
      console.error(`Failed to load cached ${type} search:`, error);

      localStorage.removeItem(cacheKey);

      return null;
    }
  };

  const saveSearchCache = (type, searchQuery, location, data) => {
    const cacheKey = getSearchCacheKey(type, searchQuery, location);

    if (!cacheKey || !Array.isArray(data)) {
      return;
    }

    try {
      localStorage.setItem(cacheKey, JSON.stringify(data));
    } catch (error) {
      console.error(`Failed to cache ${type} search:`, error);
    }
  };

  /*
   * -----------------------------------------
   * LOAD SEARCH LOCATION
   * -----------------------------------------
   *
   * Priority:
   * 1. Previously selected search location
   * 2. Current HomePage location
   * 3. No location
   */

  useEffect(() => {
    const loadSearchLocation = () => {
      const savedSearchLocation = localStorage.getItem('searchLocation');

      if (savedSearchLocation) {
        try {
          const parsedLocation = JSON.parse(savedSearchLocation);

          if (parsedLocation?.countryCode) {
            setSearchLocation(parsedLocation);

            return;
          }
        } catch (error) {
          console.error('Invalid saved search location:', error);

          localStorage.removeItem('searchLocation');
        }
      }

      const homeFeedLocation = localStorage.getItem('homeFeedLocation');

      if (homeFeedLocation) {
        try {
          const parsedLocation = JSON.parse(homeFeedLocation);

          if (parsedLocation?.countryCode) {
            setSearchLocation(parsedLocation);

            localStorage.setItem('searchLocation', JSON.stringify(parsedLocation));

            return;
          }
        } catch (error) {
          console.error('Invalid home feed location:', error);
        }
      }

      setSearchLocation(null);
    };

    loadSearchLocation();
  }, []);

  /*
   * -----------------------------------------
   * SEARCH USERS + POSTS
   * -----------------------------------------
   */

  useEffect(() => {
    if (!searchLocation?.countryCode) {
      return;
    }

    let requestActive = true;

    const search = async () => {
      const trimmedQuery = query.trim();

      /*
       * -----------------------------------------
       * LOAD USERS CACHE
       * -----------------------------------------
       */

      const cachedUsers = loadSearchCache('users', trimmedQuery, searchLocation);

      /*
       * -----------------------------------------
       * LOAD POSTS CACHE
       * -----------------------------------------
       */

      const cachedPosts = loadSearchCache('posts', trimmedQuery, searchLocation);

      /*
       * -----------------------------------------
       * SHOW CACHE IMMEDIATELY
       * -----------------------------------------
       */

      if (cachedUsers) {
        setUsers(cachedUsers);
        setLoadingUsers(false);
        setHasSearchedUsers(true);
      } else {
        /*
         * Keep existing results visible while
         * the new search is happening.
         *
         * We do NOT clear them.
         */
        setLoadingUsers(true);
        setHasSearchedUsers(false);
      }

      if (cachedPosts) {
        setPosts(cachedPosts);
        setLoadingPosts(false);
        setHasSearchedPosts(true);
      } else {
        /*
         * Keep existing posts visible while
         * the new search is happening.
         */
        setLoadingPosts(true);
        setHasSearchedPosts(false);
      }

      /*
       * -----------------------------------------
       * BUILD REQUEST
       * -----------------------------------------
       */

      const params = new URLSearchParams();

      params.set('query', trimmedQuery);
      params.set('countryCode', searchLocation.countryCode);

      if (searchLocation.stateCode) {
        params.set('stateCode', searchLocation.stateCode);
      }

      /*
       * -----------------------------------------
       * REQUESTS
       * -----------------------------------------
       */

      try {
        const [usersResponse, postsResponse] = await Promise.all([
          api.get(`/auth/search?${params.toString()}`),
          api.get(`/posts/search?${params.toString()}`),
        ]);

        /*
         * IMPORTANT:
         *
         * If another search started while these
         * requests were running, don't allow this
         * older request to overwrite the newer one.
         */

        if (!requestActive) {
          return;
        }

        const freshUsers = usersResponse.data.users || [];

        const freshPosts = postsResponse.data.posts || [];

        setUsers(freshUsers);
        setPosts(freshPosts);

        setHasSearchedUsers(true);
        setHasSearchedPosts(true);

        /*
         * Save fresh results.
         */

        saveSearchCache('users', trimmedQuery, searchLocation, freshUsers);

        saveSearchCache('posts', trimmedQuery, searchLocation, freshPosts);
      } catch (error) {
        if (!requestActive) {
          return;
        }

        console.error('Search failed:', error);

        /*
         * Only show an error if there is no
         * existing result to keep visible.
         */

        if (!cachedUsers && !cachedPosts) {
          toast.error(error?.response?.data?.message || 'Failed to search');
        }
      } finally {
        if (requestActive) {
          setLoadingUsers(false);
          setLoadingPosts(false);
          setHasSearchedUsers(true);
          setHasSearchedPosts(true);
        }
      }
    };

    /*
     * Keep the existing 300ms debounce.
     */

    const timeout = setTimeout(search, 300);

    return () => {
      clearTimeout(timeout);

      /*
       * Prevent this request from updating
       * the UI after a newer search begins.
       */
      requestActive = false;
    };
  }, [query, searchLocation]);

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

    setSearchLocation(newLocation);

    localStorage.setItem('searchLocation', JSON.stringify(newLocation));

    setShowLocationPicker(false);
  };

  /*
   * -----------------------------------------
   * USER NAME
   * -----------------------------------------
   */

  const getFullName = (user) => {
    return [user.firstName, user.otherName, user.lastName].filter(Boolean).join(' ');
  };

  /*
   * -----------------------------------------
   * SEARCH SKELETON
   * -----------------------------------------
   */

  const PeopleSkeleton = () => {
    return (
      <div className="animate-pulse divide-y divide-gray-100 dark:divide-gray-800">
        {[1, 2, 3].map((item) => (
          <div key={item} className="flex items-center gap-3 px-4 py-4">
            <div className="h-10 w-10 rounded-full bg-gray-200 dark:bg-neutral-800" />

            <div className="flex-1">
              <div className="mb-2 h-3 w-36 rounded bg-gray-200 dark:bg-neutral-800" />

              <div className="h-2 w-20 rounded bg-gray-200 dark:bg-neutral-800" />
            </div>
          </div>
        ))}
      </div>
    );
  };

  const PostsSkeleton = () => {
    return (
      <div className="animate-pulse">
        {[1, 2].map((item) => (
          <div key={item} className="border-b border-gray-200 px-4 py-4 dark:border-gray-800">
            <div className="mb-3 flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-gray-200 dark:bg-neutral-800" />

              <div className="flex-1">
                <div className="mb-2 h-3 w-32 rounded bg-gray-200 dark:bg-neutral-800" />

                <div className="h-2 w-20 rounded bg-gray-200 dark:bg-neutral-800" />
              </div>
            </div>

            <div className="mb-3 h-3 w-3/4 rounded bg-gray-200 dark:bg-neutral-800" />

            <div className="h-56 w-full rounded-xl bg-gray-200 dark:bg-neutral-800" />
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="mx-auto w-full max-w-5xl min-w-0 overflow-x-hidden">
      {/* =====================================
          SEARCH HEADER
          ===================================== */}

      <div className="border-b border-gray-200 bg-white px-4 py-4 dark:border-gray-800 dark:bg-black">
        <div className="flex items-center gap-2 md:block">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-gray-700 transition hover:bg-gray-100 md:hidden dark:text-gray-200 dark:hover:bg-neutral-900"
            aria-label="Go back"
          >
            <ArrowLeft />
          </button>

          <div className="relative flex-1">
            <SearchIcon size={20} className="absolute top-1/2 left-4 -translate-y-1/2 text-gray-400" />

            <input
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search users and posts..."
              className="w-full rounded-full bg-gray-100 py-3 pr-4 pl-11 transition outline-none focus:ring-2 focus:ring-red-500 dark:bg-neutral-900"
            />
          </div>
        </div>

        {/* Search location */}

        <button
          type="button"
          onClick={() => setShowLocationPicker(true)}
          className="mt-3 flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition hover:bg-gray-100 dark:hover:bg-neutral-900"
        >
          <div className="flex items-center gap-2">
            <MapPin size={18} className="text-red-600" />

            <span className="font-medium">{searchLocation?.name || 'Select location'}</span>
          </div>

          <span className="text-gray-400">⌄</span>
        </button>
      </div>

      {/* =====================================
          USERS
          ===================================== */}

      <section>
        <div className="flex items-center gap-2 border-b border-gray-200 px-4 py-4 dark:border-gray-800">
          <Users size={20} />

          <h2 className="text-lg font-bold">People</h2>
        </div>

        {loadingUsers && users.length === 0 ? (
          <PeopleSkeleton />
        ) : users.length === 0 && hasSearchedUsers ? (
          <div className="px-4 py-8 text-center text-gray-500">No people found.</div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            <div className="max-h-72 overflow-y-auto">
              {users.map((user) => {
                const fullName = getFullName(user);

                return (
                  <div
                    key={user._id}
                    onClick={() => navigate(`/profile/${user._id}`)}
                    className="flex cursor-pointer items-center gap-3 px-4 py-4 transition hover:bg-gray-100 dark:hover:bg-neutral-900"
                  >
                    <Avatar src={user.profilePicture} alt={fullName} size="md" />

                    <div className="min-w-0">
                      <p className="truncate font-semibold">{fullName}</p>

                      {user.role && <p className="truncate text-sm text-gray-500">{user.role}</p>}

                      {user.location?.name && (
                        <div className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                          <MapPin size={13} />

                          {user.location.name}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* =====================================
          POSTS
          ===================================== */}

      <section>
        <div className="flex items-center gap-2 border-b border-gray-200 px-4 py-4 dark:border-gray-800">
          <FileText size={20} />

          <h2 className="text-lg font-bold">Posts</h2>
        </div>

        {loadingPosts && posts.length === 0 ? (
          <PostsSkeleton />
        ) : posts.length === 0 && hasSearchedPosts ? (
          <div className="px-4 py-8 text-center text-gray-500">No posts found.</div>
        ) : (
          <div className="min-w-0">
            <div className="max-h-[600px] overflow-y-auto">
              {posts.map((post) => (
                <PostCard
                  key={post._id}
                  post={post}
                  isFeedMuted={isFeedMuted}
                  setIsFeedMuted={setIsFeedMuted}
                  compactMedia
                />
              ))}
            </div>
          </div>
        )}
      </section>

      {/* =====================================
          LOCATION PICKER
          ===================================== */}

      <LocationPickerModal
        open={showLocationPicker}
        onClose={() => setShowLocationPicker(false)}
        onSelect={handleLocationSelect}
      />
    </div>
  );
}

export default SearchPage;
