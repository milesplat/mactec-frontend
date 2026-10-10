import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

import CommentInput from '../components/CommentInput';
import CommentCard from '../components/CommentCard';
import PostCard from '../features/posts/PostCard';
import { ArrowLeft } from 'lucide-react';

function PostPage() {
  const { id } = useParams();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comments, setComments] = useState([]);

  const navigate = useNavigate();

  /*
   * -----------------------------------------
   * CACHE HELPERS
   * -----------------------------------------
   */

  const getPostCacheKey = (postId) => {
    if (!postId) {
      return null;
    }

    return `post:${postId}`;
  };

  const getCommentsCacheKey = (postId) => {
    if (!postId) {
      return null;
    }

    return `postComments:${postId}`;
  };

  const loadCachedPost = (postId) => {
    const cacheKey = getPostCacheKey(postId);

    if (!cacheKey) {
      return null;
    }

    try {
      const cachedPost = localStorage.getItem(cacheKey);

      if (!cachedPost) {
        return null;
      }

      const parsedPost = JSON.parse(cachedPost);

      if (!parsedPost || typeof parsedPost !== 'object') {
        localStorage.removeItem(cacheKey);
        return null;
      }

      return parsedPost;
    } catch (error) {
      console.error('Failed to load cached post:', error);

      localStorage.removeItem(cacheKey);

      return null;
    }
  };

  const savePostToCache = (postId, postData) => {
    const cacheKey = getPostCacheKey(postId);

    if (!cacheKey || !postData) {
      return;
    }

    try {
      localStorage.setItem(cacheKey, JSON.stringify(postData));
    } catch (error) {
      console.error('Failed to cache post:', error);
    }
  };

  const loadCachedComments = (postId) => {
    const cacheKey = getCommentsCacheKey(postId);

    if (!cacheKey) {
      return null;
    }

    try {
      const cachedComments = localStorage.getItem(cacheKey);

      if (!cachedComments) {
        return null;
      }

      const parsedComments = JSON.parse(cachedComments);

      if (!Array.isArray(parsedComments)) {
        localStorage.removeItem(cacheKey);
        return null;
      }

      return parsedComments;
    } catch (error) {
      console.error('Failed to load cached comments:', error);

      localStorage.removeItem(cacheKey);

      return null;
    }
  };

  const saveCommentsToCache = (postId, commentsData) => {
    const cacheKey = getCommentsCacheKey(postId);

    if (!cacheKey || !Array.isArray(commentsData)) {
      return;
    }

    try {
      localStorage.setItem(cacheKey, JSON.stringify(commentsData));
    } catch (error) {
      console.error('Failed to cache comments:', error);
    }
  };

  /*
   * -----------------------------------------
   * LOAD POST + COMMENTS
   * -----------------------------------------
   */

  useEffect(() => {
    if (!id) {
      return;
    }

    /*
     * -----------------------------------------
     * LOAD CACHE FIRST
     * -----------------------------------------
     */

    const cachedPost = loadCachedPost(id);
    const cachedComments = loadCachedComments(id);

    /*
     * Show cached post immediately.
     */

    if (cachedPost) {
      setPost(cachedPost);
      setLoading(false);
    } else {
      setPost(null);
      setLoading(true);
    }

    /*
     * Show cached comments immediately.
     */

    if (cachedComments) {
      setComments(cachedComments);
    } else {
      setComments([]);
    }

    /*
     * -----------------------------------------
     * FETCH FRESH POST
     * -----------------------------------------
     */

    const fetchPost = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/posts/${id}`, {
          withCredentials: true,
        });

        const freshPost = res.data.post;

        setPost(freshPost);

        savePostToCache(id, freshPost);
      } catch (error) {
        console.error(error);

        /*
         * Only show an error when there
         * was no cached post to display.
         */

        if (!cachedPost) {
          toast.error(error?.response?.data?.message || 'Failed to load post');
        }
      } finally {
        setLoading(false);
      }
    };

    /*
     * -----------------------------------------
     * FETCH FRESH COMMENTS
     * -----------------------------------------
     */

    const fetchComments = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/comments/${id}`);

        const freshComments = res.data.comments || [];

        setComments(freshComments);

        saveCommentsToCache(id, freshComments);
      } catch (error) {
        console.error(error);

        /*
         * Only show an error when there
         * were no cached comments.
         */

        if (!cachedComments) {
          toast.error('Failed to load comments');
        }
      }
    };

    /*
     * Both requests happen concurrently.
     */

    fetchPost();
    fetchComments();
  }, [id]);

  /*
   * -----------------------------------------
   * POST SKELETON
   * -----------------------------------------
   */

  const PostSkeleton = () => {
    return (
      <div className="animate-pulse">
        {/* Header */}

        <div className="flex items-center gap-3 border-b border-gray-200 px-4 py-4 dark:border-gray-800">
          <div className="h-10 w-10 rounded-full bg-gray-200 dark:bg-neutral-800" />

          <div className="flex-1">
            <div className="mb-2 h-3 w-32 rounded bg-gray-200 dark:bg-neutral-800" />

            <div className="h-2 w-20 rounded bg-gray-200 dark:bg-neutral-800" />
          </div>
        </div>

        {/* Text */}

        <div className="px-4 py-4">
          <div className="mb-2 h-3 w-3/4 rounded bg-gray-200 dark:bg-neutral-800" />

          <div className="h-3 w-1/2 rounded bg-gray-200 dark:bg-neutral-800" />
        </div>

        {/* Media */}

        <div className="h-80 w-full bg-gray-200 dark:bg-neutral-800" />
      </div>
    );
  };

  /*
   * -----------------------------------------
   * INITIAL LOADING
   * -----------------------------------------
   */

  if (loading && !post) {
    return (
      <div className="relative w-full overflow-hidden">
        {/* Mobile Back Header */}

        <div className="fixed top-0 z-30 w-full border-b border-gray-400 bg-white px-4 py-3 md:hidden dark:bg-black">
          <button onClick={() => navigate(-1)} className="flex items-center font-medium">
            <ArrowLeft size={22} />
          </button>
        </div>

        <PostSkeleton />
      </div>
    );
  }

  /*
   * -----------------------------------------
   * POST NOT FOUND
   * -----------------------------------------
   */

  if (!post) {
    return <div className="p-4">Post not found</div>;
  }

  /*
   * -----------------------------------------
   * PAGE
   * -----------------------------------------
   */

  return (
    <div className="relative w-full overflow-hidden">
      {/* =====================================
          MOBILE BACK HEADER
          ===================================== */}

      <div className="fixed top-0 z-30 w-full border-b border-gray-400 bg-white px-4 py-3 md:hidden dark:bg-black">
        <button onClick={() => navigate(-1)} className="flex items-center font-medium">
          <ArrowLeft size={22} />
        </button>
      </div>

      {/* =====================================
          POST
          ===================================== */}

      <PostCard post={post} />

      {/* =====================================
          COMMENTS
          ===================================== */}

      <div className="pb-28">
        {comments.map((comment) => (
          <CommentCard
            key={comment._id}
            comment={comment}
            postId={id}
            onDelete={(commentId) => {
              setComments((prev) => {
                const updatedComments = prev.filter((c) => c._id !== commentId);

                saveCommentsToCache(id, updatedComments);

                return updatedComments;
              });

              setPost((prev) => {
                const updatedPost = {
                  ...prev,
                  commentsCount: Math.max(0, prev.commentsCount - 1),
                };

                savePostToCache(id, updatedPost);

                return updatedPost;
              });
            }}
          />
        ))}
      </div>

      {/* =====================================
          FIXED COMMENT BOX
          ===================================== */}

      <div className="fixed bottom-0 w-full max-w-xl border-t border-gray-300 bg-white md:bottom-0 lg:max-w-205.5 dark:bg-black">
        <CommentInput
          postId={id}
          onCommentCreated={(newComment) => {
            setComments((prev) => {
              const updatedComments = [newComment, ...prev];

              saveCommentsToCache(id, updatedComments);

              return updatedComments;
            });

            setPost((prev) => {
              const updatedPost = {
                ...prev,
                commentsCount: prev.commentsCount + 1,
              };

              savePostToCache(id, updatedPost);

              return updatedPost;
            });
          }}
        />
      </div>
    </div>
  );
}

export default PostPage;
