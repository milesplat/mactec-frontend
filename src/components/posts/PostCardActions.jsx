import { Bookmark, Heart, MessageCircle } from 'lucide-react';

function PostCardActions({ handleLike, navigate, post, handleSave, liked, likeCount, saved }) {
  return (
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
  );
}

export default PostCardActions;
