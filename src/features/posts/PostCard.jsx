import Card from '../../components/ui/Card';
import { Bookmark, Heart, MessageCircle, Volume2, VolumeX, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import useAuthStore from '../../store/useAuthStore';
import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../lib/axios';
import PostMenu from '../../components/PostMenu';
import Avatar from '../../components/Avatar';
import MediaViewer from '../../components/MediaViewer/MediaViewer';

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
      {/* Header */}
      <div className="flex items-center">
        {/* Profile info */}
        <div
          onClick={() => navigate(`/profile/${post.user?._id}`)}
          className="ml-4 flex cursor-pointer items-center gap-3"
        >
          <Avatar
            src={post.user?.profilePicture}
            alt={`${post.user?.firstName || ''} ${post.user?.lastName || ''}`.trim()}
            className="h-10 w-10 flex-shrink-0"
            onClick={() => navigate(`/profile/${post.user?._id}`)}
          />

          <div>
            <h3 className="text-base font-semibold">
              {post.user?.firstName} {post.user?.otherName ? `${post.user.otherName} ` : ''}
              {post.user?.lastName}
            </h3>

            <p className="text-sm text-gray-500">
              {formatDistanceToNow(new Date(post.createdAt), {
                addSuffix: true,
              })}
            </p>
          </div>
        </div>

        <div onClick={() => navigate(`/post/${post._id}`)} className="h-12 flex-1 cursor-pointer" />

        {/* Right section */}
        <div className="mr-4 flex items-center gap-3">
          {/* Location */}
          <div
            onClick={() => navigate(`/post/${post._id}`)}
            className="flex cursor-pointer items-center gap-1 text-xs text-gray-500"
          >
            📍 {locationLabel}
          </div>

          {/* Menu */}
          <PostMenu isOwner={isOwner} onDelete={handleDelete} postId={post._id} post={post} />
        </div>
      </div>

      {/* Content */}
      <div onClick={() => navigate(`/post/${post._id}`)} className="mx-4 mt-4 cursor-pointer">
        <p className="leading-relaxed">{post.text}</p>
      </div>

      {/* Media */}
      {mediaCount > 0 && (
        <div className="mt-4">
          {/* ONE IMAGE */}
          {mediaCount === 1 && (
            <div className="relative w-full">
              {post.media[0].type === 'image' ? (
                <img
                  src={post.media[0].url}
                  alt=""
                  onClick={(e) => {
                    e.stopPropagation();
                    openMediaViewer(0);
                  }}
                  className={`${compactMedia ? 'h-[300px] md:h-[360px]' : 'h-[560px] md:h-[660px]'} w-full cursor-pointer object-cover`}
                />
              ) : (
                <>
                  <video
                    ref={(element) => {
                      feedVideoRefs.current[0] = element;
                    }}
                    src={post.media[0].url}
                    muted={isFeedMuted}
                    playsInline
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      openMediaViewer(0);
                    }}
                    className={`${compactMedia ? 'h-[300px] md:h-[360px]' : 'h-[560px] md:h-[660px]'} w-full cursor-pointer object-cover`}
                  />

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleVideoMute();
                    }}
                    className="absolute right-3 bottom-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white"
                  >
                    {isFeedMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                  </button>
                </>
              )}
            </div>
          )}

          {/* TWO IMAGES */}
          {mediaCount === 2 && (
            <div className="grid grid-cols-2 gap-1">
              {post.media.map((media, index) => (
                <div key={index} className={`relative ${compactMedia ? 'h-[180px] md:h-[220px]' : 'h-[300px]'}`}>
                  {media.type === 'image' ? (
                    <img
                      src={media.url}
                      onClick={(e) => {
                        e.stopPropagation();
                        openMediaViewer(index);
                      }}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <>
                      <video
                        ref={(element) => {
                          feedVideoRefs.current[index] = element;
                        }}
                        src={media.url}
                        muted={isFeedMuted}
                        playsInline
                        onClick={(e) => {
                          e.stopPropagation();
                          openMediaViewer(index);
                        }}
                        className="h-full w-full cursor-pointer object-cover"
                      />

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleVideoMute();
                        }}
                        className="absolute right-2 bottom-2 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white"
                      >
                        {isFeedMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                      </button>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* THREE IMAGES */}
          {mediaCount === 3 && (
            <div className={`mb-4 flex gap-1 ${compactMedia ? 'h-[220px] lg:h-[300px]' : 'h-[300px] lg:h-[500px]'}`}>
              {/* Left large image */}
              <div className="relative h-full w-1/2">
                {post.media[0].type === 'image' ? (
                  <img
                    src={post.media[0].url}
                    onClick={(e) => {
                      e.stopPropagation();
                      openMediaViewer(0);
                    }}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <>
                    <video
                      ref={(element) => {
                        feedVideoRefs.current[0] = element;
                      }}
                      src={post.media[0].url}
                      muted={isFeedMuted}
                      playsInline
                      onClick={(e) => {
                        e.stopPropagation();
                        openMediaViewer(0);
                      }}
                      className="h-full w-full cursor-pointer object-cover"
                    />

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleVideoMute();
                      }}
                      className="absolute right-2 bottom-2 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white"
                    >
                      {isFeedMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                    </button>
                  </>
                )}
              </div>

              {/* Right stacked images */}
              <div className="flex w-1/2 flex-col gap-1 overflow-hidden">
                {[1, 2].map((i) => (
                  <div key={i} className="relative h-1/2">
                    {post.media[i].type === 'image' ? (
                      <img
                        src={post.media[i].url}
                        onClick={(e) => {
                          e.stopPropagation();
                          openMediaViewer(i);
                        }}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <>
                        <video
                          ref={(element) => {
                            feedVideoRefs.current[i] = element;
                          }}
                          src={post.media[i].url}
                          muted={isFeedMuted}
                          playsInline
                          onClick={(e) => {
                            e.stopPropagation();
                            openMediaViewer(i);
                          }}
                          className="h-full w-full cursor-pointer object-cover"
                        />

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleVideoMute();
                          }}
                          className="absolute right-2 bottom-2 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white"
                        >
                          {isFeedMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                        </button>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* FOUR OR MORE */}
          {mediaCount >= 4 && (
            <div className="grid grid-cols-2 gap-1">
              {post.media.slice(0, 4).map((media, index) => (
                <div key={index} className={`relative ${compactMedia ? 'h-40 md:h-52' : 'h-80'}`}>
                  {media.type === 'image' ? (
                    <img
                      src={media.url}
                      onClick={(e) => {
                        e.stopPropagation();
                        openMediaViewer(index);
                      }}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <>
                      <video
                        ref={(element) => {
                          feedVideoRefs.current[index] = element;
                        }}
                        src={media.url}
                        muted={isFeedMuted}
                        playsInline
                        onClick={(e) => {
                          e.stopPropagation();
                          openMediaViewer(index);
                        }}
                        className="h-full w-full cursor-pointer object-cover"
                      />

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleVideoMute();
                        }}
                        className="absolute right-2 bottom-2 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white"
                      >
                        {isFeedMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                      </button>
                    </>
                  )}

                  {index === 3 && mediaCount > 4 && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                      <span className="text-3xl font-bold text-white">+{mediaCount - 4}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="mx-4 mt-3 pt-3">
        <div className="flex w-full items-center justify-between">
          <button onClick={handleLike} className="flex items-center gap-2 font-medium">
            <Heart size={18} fill={liked ? 'red' : 'none'} color={liked ? 'red' : 'currentColor'} />

            <span>{likeCount}</span>
          </button>

          <button onClick={() => navigate(`/post/${post._id}`)} className="flex items-center gap-2 font-medium">
            <MessageCircle size={18} />
            <span>{post.commentsCount || 0}</span>
          </button>

          <button onClick={handleSave} className="flex items-center gap-2 font-medium">
            <Bookmark size={18} fill={saved ? 'red' : 'none'} color={saved ? 'red' : 'currentColor'} />
          </button>
        </div>
      </div>

      <MediaViewer
        isOpen={mediaViewerOpen}
        onClose={() => setMediaViewerOpen(false)}
        media={post.media}
        startIndex={selectedMediaIndex}
      />

      {showDeleteConfirm && (
        <div
          className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm"
          onClick={() => {
            if (!isDeleting) {
              setShowDeleteConfirm(false);
            }
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl dark:bg-neutral-900"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Delete post?</h2>

              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isDeleting}
                className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-neutral-800"
              >
                <X size={20} />
              </button>
            </div>

            <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
              Are you sure you want to delete this post? This action cannot be undone.
            </p>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isDeleting}
                className="flex-1 rounded-xl border border-gray-300 px-4 py-3 font-medium hover:bg-gray-100 disabled:opacity-50 dark:border-gray-700 dark:hover:bg-neutral-800"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmDelete}
                disabled={isDeleting}
                className="flex-1 rounded-xl bg-red-600 px-4 py-3 font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}

export default PostCard;
