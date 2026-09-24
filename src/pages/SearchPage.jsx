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

  const [isFeedMuted, setIsFeedMuted] = useState(true);
  const navigate = useNavigate();

  /*
   * Load SearchPage location.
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
            localStorage.setItem(
              'searchLocation',
              JSON.stringify(parsedLocation)
            );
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
   * Search users and posts.
   */
  useEffect(() => {
    const search = async () => {
      if (!searchLocation?.countryCode) {
        return;
      }

      setLoadingUsers(true);
      setLoadingPosts(true);

      try {
        const params = new URLSearchParams();

        params.set('query', query.trim());
        params.set('countryCode', searchLocation.countryCode);

        if (searchLocation.stateCode) {
          params.set('stateCode', searchLocation.stateCode);
        }

        const [usersResponse, postsResponse] = await Promise.all([
          api.get(`/auth/search?${params.toString()}`),
          api.get(`/posts/search?${params.toString()}`),
        ]);

        setUsers(usersResponse.data.users || []);
        setPosts(postsResponse.data.posts || []);
      } catch (error) {
        console.error('Search failed:', error);
        toast.error(
          error?.response?.data?.message || 'Failed to search'
        );
      } finally {
        setLoadingUsers(false);
        setLoadingPosts(false);
      }
    };

    const timeout = setTimeout(search, 300);

    return () => clearTimeout(timeout);
  }, [query, searchLocation]);

  const handleLocationSelect = (location) => {
    const newLocation = {
      type: location.type,
      name: location.name,
      countryCode: location.countryCode,
      stateCode: location.stateCode || null,
      countryName: location.countryName || null,
    };

    setSearchLocation(newLocation);

    localStorage.setItem(
      'searchLocation',
      JSON.stringify(newLocation)
    );

    setShowLocationPicker(false);
  };

  const getFullName = (user) => {
    return [user.firstName, user.otherName, user.lastName]
      .filter(Boolean)
      .join(' ');
  };

 

  return (
    <div className="mx-auto w-full max-w-5xl min-w-0 overflow-x-hidden">
      {/* Search header */}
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
      <SearchIcon
        size={20}
        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
      />

      <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search users and posts..."
            className="w-full rounded-full bg-gray-100 py-3 pl-11 pr-4 outline-none transition focus:ring-2 focus:ring-red-500 dark:bg-neutral-900"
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

            <span className="font-medium">
              {searchLocation?.name || 'Select location'}
            </span>
          </div>

          <span className="text-gray-400">⌄</span>
        </button>
      </div>

      {/* Users */}
      <section>
        <div className="flex items-center gap-2 border-b border-gray-200 px-4 py-4 dark:border-gray-800">
          <Users size={20} />
          <h2 className="text-lg font-bold">People</h2>
        </div>

        {loadingUsers ? (
          <div className="px-4 py-8 text-center text-gray-500">
            Searching people...
          </div>
        ) : users.length === 0 ? (
          <div className="px-4 py-8 text-center text-gray-500">
            No people found.
          </div>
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
                  <Avatar
                    src={user.profilePicture}
                    alt={fullName}
                    size="md"
                  />

                  <div className="min-w-0">
                    <p className="truncate font-semibold">
                      {fullName}
                    </p>

                    {user.role && (
                      <p className="truncate text-sm text-gray-500">
                        {user.role}
                      </p>
                    )}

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

      {/* Posts */}
      <section>
        <div className="flex items-center gap-2 border-b border-gray-200 px-4 py-4 dark:border-gray-800">
          <FileText size={20} />
          <h2 className="text-lg font-bold">Posts</h2>
        </div>

        {loadingPosts ? (
          <div className="px-4 py-8 text-center text-gray-500">
            Searching posts...
          </div>
        ) : posts.length === 0 ? (
          <div className="px-4 py-8 text-center text-gray-500">
            No posts found.
          </div>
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

      <LocationPickerModal
        open={showLocationPicker}
        onClose={() => setShowLocationPicker(false)}
        onSelect={handleLocationSelect}
      />
    </div>
  );
}

export default SearchPage;