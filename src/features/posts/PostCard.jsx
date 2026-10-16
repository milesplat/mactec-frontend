import Card from '../../components/ui/Card';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../../store/useAuthStore';
import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../lib/axios';
import MediaViewer from '../../components/MediaViewer/MediaViewer';
import PostCardHeader from '../../components/posts/PostCardHeader';
import PostCardContent from '../../components/posts/PostCardContent';
import PostCardMedia from '../../components/posts/PostCardMedia';
import PostCardActions from '../../components/posts/PostCardActions';
import PostDeleteConfirmation from '../../components/posts/PostDeleteConfirmation';

function PostCard({ post, isFeedMuted, setIsFeedMuted, onPostDeleted, compactMedia = false }) {

  const navigate = useNavigate();

  const user = useAuthStore((state) => state.user);

  const mediaCount = post.media?.length || 0;

  const locationLabel = post.location?.name || '';

  const isOwner = user && String(post.user?._id) === String(user._id || user.id);

  const [liked, setLiked] = useState(post.likes?.includes(user?._id));

  const [likeCount, setLikeCount] = useState(post.likes?.length || 0);

  const [saved, setSaved] = useState(user?.savedPosts?.includes(post._id));

  const [mediaViewerOpen, setMediaViewerOpen] = useState(false);

  const [selectedMediaIndex, setSelectedMediaIndex] = useState(0);

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const [isDeleting, setIsDeleting] = useState(false);

  const feedVideoRefs = useRef([]);

  useEffect(() => {

    const videos = feedVideoRefs.current;

    if (!videos.length) return;

    videos.forEach((video) => {

      if (video) {

        video.muted = isFeedMuted;

      }

    });

    const observer = new IntersectionObserver(

      (entries) => {

        entries.forEach((entry) => {

          const video = entry.target;

          if (entry.isIntersecting) {

            video.muted = isFeedMuted;

            video.play().catch(() => {});

          } else {

            video.pause();

          }

        });

      },

      {

        threshold: 0.6,

      },

    );

    videos.forEach((video) => {

      if (video) {

        observer.observe(video);

      }

    });

    return () => {

      observer.disconnect();

    };

  }, [post.media, isFeedMuted]);

  const handleLike = async () => {

    if (!user) {

      toast.error('Please login to like posts');

      navigate('/login');

      return;

    }

    // Save previous state in case request fails

    const previousLiked = liked;

    const previousCount = likeCount;

    // Optimistic update

    setLiked(!liked);

    if (liked) {

      setLikeCount((prev) => prev - 1);

    } else {

      setLikeCount((prev) => prev + 1);

    }

    try {

      await api.put(`/posts/${post._id}/like`);

    } catch (error) {

      // Revert if backend fails

      setLiked(previousLiked);

      setLikeCount(previousCount);

      toast.error(error?.response?.data?.message || 'Failed to like post');

    }

  };

  const handleDelete = async () => {

    if (!user) {

      toast.error('Please Login');

      navigate('/login');

      return;

    }

    setShowDeleteConfirm(true);

  };

  const confirmDelete = async () => {

    try {

      setIsDeleting(true);

      await api.delete(`/posts/${post._id}`);

      setShowDeleteConfirm(false);

      if (onPostDeleted) {

        onPostDeleted(post._id);

      }

      toast.success('Post deleted');

    } catch (error) {

      toast.error(error?.response?.data?.message || 'Failed to delete post');

    } finally {

      setIsDeleting(false);

    }

  };

  const handleSave = async () => {

    if (!user) {

      toast.error('Please login to save posts');

      navigate('/login');

      return;

    }

    const previousSaved = saved;

    // Optimistic update

    setSaved(!saved);

    try {

      await api.put(`/posts/${post._id}/save`);

    } catch (error) {

      // revert if failed

      setSaved(previousSaved);

      toast.error(error?.response?.data?.message || 'Failed to save post');

    }

  };

  const openMediaViewer = (index) => {

    setSelectedMediaIndex(index);

    setMediaViewerOpen(true);

  };

  const toggleVideoMute = () => {

    setIsFeedMuted((current) => !current);

  };

  return (
    <Card className="-mx-4 border-b">
      <PostCardHeader post={post} navigate={navigate} locationLabel={locationLabel} isOwner={isOwner} handleDelete={handleDelete} />
      <PostCardContent post={post} navigate={navigate} />
      <PostCardMedia
        post={post}
        mediaCount={mediaCount}
        compactMedia={compactMedia}
        feedVideoRefs={feedVideoRefs}
        openMediaViewer={openMediaViewer}
        isFeedMuted={isFeedMuted}
        toggleVideoMute={toggleVideoMute}
      />
      <PostCardActions handleLike={handleLike} navigate={navigate} post={post} handleSave={handleSave} liked={liked} likeCount={likeCount} saved={saved} />
      <MediaViewer
        isOpen={mediaViewerOpen}
        onClose={() => setMediaViewerOpen(false)}
        media={post.media}
        startIndex={selectedMediaIndex}
      />
      <PostDeleteConfirmation
        showDeleteConfirm={showDeleteConfirm}
        isDeleting={isDeleting}
        setShowDeleteConfirm={setShowDeleteConfirm}
        confirmDelete={confirmDelete}
      />
    </Card>
  );
}

export default PostCard;
