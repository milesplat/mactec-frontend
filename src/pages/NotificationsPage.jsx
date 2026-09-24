import { useEffect, useState } from 'react';
import { Heart, MessageCircle, Reply, UserPlus, Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';

import api from '../lib/axios';
import Avatar from '../components/Avatar';
import useNotificationStore from '../store/useNotificationStore';

function NotificationsPage() {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const setUnreadCount = useNotificationStore((state) => state.setUnreadCount);

  const decreaseUnreadCount = useNotificationStore((state) => state.decreaseUnreadCount);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        setLoading(true);

        const res = await api.get('/notifications');

        const fetchedNotifications = res.data.notifications || [];

        setNotifications(fetchedNotifications);

        const unreadCount = fetchedNotifications.filter((notification) => !notification.isRead).length;

        setUnreadCount(unreadCount);

        if (unreadCount > 0) {
          await api.put('/notifications/read');

          setNotifications((prev) =>
            prev.map((notification) => ({
              ...notification,
              isRead: true,
            })),
          );
        }
      } catch (error) {
        console.error(error);

        toast.error(error?.response?.data?.message || 'Failed to fetch notifications');
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, []);

  const getNotificationText = (notification) => {
    const senderName = [notification.sender?.firstName, notification.sender?.otherName, notification.sender?.lastName]
      .filter(Boolean)
      .join(' ');

    switch (notification.type) {
      case 'like':
        return (
          <>
            <span className="font-semibold">{senderName}</span> liked your post.
          </>
        );

      case 'comment':
        return (
          <>
            <span className="font-semibold">{senderName}</span> commented on your post.
          </>
        );

      case 'reply':
        return (
          <>
            <span className="font-semibold">{senderName}</span> replied to your comment.
          </>
        );

      case 'follow':
        return (
          <>
            <span className="font-semibold">{senderName}</span> started following you.
          </>
        );

      default:
        return 'You have a new notification.';
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'like':
        return <Heart size={18} fill="currentColor" />;

      case 'comment':
        return <MessageCircle size={18} />;

      case 'reply':
        return <Reply size={18} />;

      case 'follow':
        return <UserPlus size={18} />;

      default:
        return <Bell size={18} />;
    }
  };

  const handleNotificationClick = async (notification) => {
    if (!notification.isRead) {
      try {
        await api.put(`/notifications/${notification._id}/read`);

        setNotifications((prev) =>
          prev.map((item) => (item._id === notification._id ? { ...item, isRead: true } : item)),
        );

        decreaseUnreadCount();
      } catch (error) {
        console.error('Failed to mark notification as read:', error);
      }
    }

    if (notification.type === 'follow') {
      if (notification.sender?._id) {
        navigate(`/profile/${notification.sender._id}`);
      }

      return;
    }

    if (notification.post?._id) {
      navigate(`/post/${notification.post._id}`);
    }
  };

  // const handleNotificationClick = (notification) => {
  //   if (notification.type === 'follow') {
  //     if (notification.sender?._id) {
  //       navigate(`/profile/${notification.sender._id}`);
  //     }

  //     return;
  //   }

  //   if (notification.post?._id) {
  //     navigate(`/post/${notification.post._id}`);
  //   }
  // };

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-3xl">
        <div className="border-b border-gray-200 px-4 py-4 dark:border-gray-800">
          <h1 className="text-xl font-bold">Notifications</h1>
        </div>

        <div className="px-4 py-10 text-center text-gray-500">Loading notifications...</div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl min-w-0 overflow-x-hidden">
      {/* Header */}
      <div className="hidden md:block border-b border-gray-200 bg-white px-4 py-4 dark:border-gray-800 dark:bg-black">
        <h1 className="text-xl font-bold">Notifications</h1>
      </div>

      {/* Empty state */}
      {notifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-4 py-20 text-center">
          <Bell size={42} className="mb-4 text-gray-400" />

          <h2 className="text-lg font-semibold">No notifications yet</h2>

          <p className="mt-1 text-sm text-gray-500">When someone interacts with you, you'll see it here.</p>
        </div>
      ) : (
        <div>
          {notifications.map((notification) => (
            <button
              key={notification._id}
              type="button"
              onClick={() => handleNotificationClick(notification)}
              className={`mt-3 flex w-full items-center gap-3 border-b border-gray-200 px-4 py-4 text-left transition dark:border-gray-800 ${
                notification.isRead ? 'bg-white dark:bg-black' : 'bg-red-50 dark:bg-neutral-900'
              } hover:bg-gray-100 dark:hover:bg-neutral-800`}
            >
              {/* Avatar */}
              <Avatar src={notification.sender?.profilePicture} alt="" className="h-11 w-11 flex-shrink-0" />

              {/* Notification content */}
              <div className="min-w-0 flex-1">
                <p className="text-sm leading-relaxed">{getNotificationText(notification)}</p>

                <p className="mt-1 text-xs text-gray-500">
                  {formatDistanceToNow(new Date(notification.createdAt), {
                    addSuffix: true,
                  })}
                </p>
              </div>

              {/* Notification icon */}
              <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-gray-100 dark:bg-neutral-800">
                {getNotificationIcon(notification.type)}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default NotificationsPage;
