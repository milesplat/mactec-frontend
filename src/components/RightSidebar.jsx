import { useEffect, useState } from 'react';
import Card from './ui/Card';
import api from '../lib/axios';
import Avatar from './Avatar';
import useAuthStore from '../store/useAuthStore';

function RightSidebar() {
  const user = useAuthStore((state) => state.user);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [followingInProgress, setFollowingInProgress] = useState([]);

  useEffect(() => {
    if (!user?._id) {
      setUsers([]);
      setLoading(false);
      return;
    }

    let cancelled = false;

    const fetchSuggestedAccounts = async () => {
      setLoading(true);

      try {
        const res = await api.get('/auth/suggested-accounts');

        if (!cancelled) {
          setUsers(res.data.users || []);
        }
      } catch (error) {
        console.error('Failed to fetch suggested accounts:', error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchSuggestedAccounts();

    return () => {
      cancelled = true;
    };
  }, [user?._id]);

  const handleFollow = async (userId) => {
    if (followingInProgress.includes(userId)) return;

    setFollowingInProgress((prev) => [...prev, userId]);

    try {
      await api.put(`/auth/follow/${userId}`);
      setUsers((prev) => prev.filter((person) => person._id !== userId));
    } catch (error) {
      console.error('Failed to follow user:', error);
    } finally {
      setFollowingInProgress((prev) => prev.filter((id) => id !== userId));
    }
  };

  return (
    <div className="h-full min-h-0 w-full">
      <Card>
        <h2 className="mb-6 text-center text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
          Suggested Accounts
        </h2>

        <div className="max-h-[calc(100vh-140px)] space-y-5 overflow-y-auto px-1 pb-2">
          {loading ? (
            <p className="py-6 text-center text-base text-gray-500">Loading accounts...</p>
          ) : users.length === 0 ? (
            <p className="py-6 text-center text-base text-gray-500">No suggested accounts available.</p>
          ) : (
            users.map((person) => {
              const fullName = [person.firstName, person.otherName, person.lastName].filter(Boolean).join(' ');

              const isFollowing = followingInProgress.includes(person._id);

              return (
                <div
                  key={person._id}
                  className="flex w-full items-center gap-4 rounded-xl border border-gray-200 p-4 transition hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-900"
                >
                  <Avatar src={person.profilePicture} alt={fullName} size="lg" />

                  <div className="min-w-0 flex-1">
                    <p className="text-base font-semibold break-words text-gray-900 dark:text-white">{fullName}</p>
                  </div>

                  <button
                    type="button"
                    disabled={isFollowing}
                    onClick={() => handleFollow(person._id)}
                    className="shrink-0 rounded-full bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isFollowing ? 'Following...' : 'Follow'}
                  </button>
                </div>
              );
            })
          )}
        </div>
      </Card>
    </div>
  );
}

export default RightSidebar;
