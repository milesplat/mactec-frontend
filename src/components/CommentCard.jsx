import { Heart, Reply, Trash2 } from "lucide-react";
import useAuthStore from "../store/useAuthStore";
import { formatDistanceToNow } from "date-fns";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import ReplyInput from "./ReplyInput";
import Avatar from "./Avatar";
import { useEffect, useState } from "react";
import api from "../lib/axios";


function CommentCard({ comment, onDelete,  postId, }) {
  const [showReplyInput, setShowReplyInput] = useState(false);
  const [showReplies, setShowReplies] = useState(false);
  const [visibleReplies, setVisibleReplies] = useState(5);
  const [replies, setReplies] = useState([]);
  const navigate = useNavigate();

  const user = useAuthStore((state) => state.user);

  const currentUserId = user?._id || user?.id;
  const [liked, setLiked] = useState(
   comment.likes?.includes(currentUserId)
  );
  const [likeCount, setLikeCount] = useState(
   comment.likes?.length || 0
  );

  

  const handleLike = async () => {

  if (!user) {
    toast.error("Please login");
    return;
  }

  const previousLiked = liked;
  const previousCount = likeCount;

  // optimistic update
  setLiked(!liked);

  if (liked) {
    setLikeCount((prev) => prev - 1);
  } else {
    setLikeCount((prev) => prev + 1);
  }

  try {

    await api.put(
      `/comments/${comment._id}/like`
    );

  } catch (error) {

    setLiked(previousLiked);
    setLikeCount(previousCount);

    toast.error(
      "Failed to like comment"
    );

  }

};

  const handleDelete = async () => {

    try {

        toast.loading("Deleting comment...", {
        id: "delete-comment",
        });

        await api.delete(
        `/comments/${comment._id}`,
        {
            withCredentials: true,
        }
        );

        toast.success("Comment deleted", {
        id: "delete-comment",
        });

        onDelete(comment._id);

    } catch (error) {

        console.log(error);

        toast.error("Failed to delete comment", {
        id: "delete-comment",
        });

    }

  };

  const isOwner = user?._id === comment.user?._id;

  useEffect(() => {

    const fetchReplies = async () => {

        try {

        const res = await api.get(
            `/comments/replies/${comment._id}`
        );

        setReplies(res.data.replies);

        } catch (error) {

        console.log(error);

        }

    };

    fetchReplies();

 }, [comment._id]);

  return (
    <div className="py-4 ml-3 mr-6 overflow-hidden">

      <div className="flex gap-3">

        {/* Profile Picture */}
        <Avatar
          src={comment.user?.profilePicture}
          alt={`${comment.user?.firstName || ''} ${comment.user?.lastName || ''}`.trim()}
          className="h-10 w-10 flex-shrink-0"
          onClick={() =>
               navigate(`/profile/${comment.user?._id}`)
           }
        />

        <div className="flex-1">

          {/* Name */}
          <div className="flex items-center gap-2">

            <span className="font-semibold">
              {comment.user?.firstName}{" "}
              {comment.user?.otherName ? `${comment.user.otherName} ` : ""}
              {comment.user?.lastName}
            </span>

            <span className="text-xs text-gray-500">
                {formatDistanceToNow(
                new Date(comment.createdAt),
                {
                    addSuffix: true,
                }
                )}
            </span>

          </div>

          {/* Text */}
          <p  className="
    px-4
    py-2
    rounded-2xl
    bg-gray-200
    dark:bg-gray-600
    break-all
    whitespace-pre-wrap
    w-fit
    max-w-full
  ">
            {comment.text}
          </p>

          {/* Actions */}
          <div className="flex gap-5 mt-1 text-sm text-gray-500">

            <button
  onClick={handleLike}
  className="flex items-center gap-1"
>
  <Heart
    size={16}
    fill={liked ? "red" : "none"}
    color={liked ? "red" : "currentColor"}
  />

  {likeCount}
</button>

            <button 
             onClick={() => setShowReplyInput( !showReplyInput ) }
             className="flex items-center gap-1">
              <Reply size={16} />
              Reply
            </button>

            {isOwner && (
              <button
               onClick={handleDelete}
               className="flex items-center gap-1">

                <Trash2 size={16} />

                Delete

              </button>
            )}
          </div>

          {showReplyInput && (

            <ReplyInput
                postId={postId}
                parentCommentId={comment._id}
                onReplyCreated={(newReply) =>
                setReplies((prev) => [
                    newReply,
                    ...prev,
                ])
                }
             />
            )}

            {replies.length > 0 && (

  <button
    onClick={() => {
  if (showReplies) {
    setVisibleReplies(5);
  }
  setShowReplies(!showReplies);

}}
    className="mt-2 text-sm font-medium"
  >
    {showReplies
      ? "Hide replies"
      : `View ${replies.length} repl${replies.length > 1 ? "ies" : "y"}`}
  </button>

)}

{showReplies && (

  <div className="pl-4 border-l mt-2">

   {replies
  .slice(0, visibleReplies)
  .map((reply) => (

    <CommentCard
      key={reply._id}
      comment={reply}
      onDelete={onDelete}
      postId={postId}
    />

))}

{visibleReplies < replies.length && (

  <button
    onClick={() =>
      setVisibleReplies(
        (prev) => prev + 5
      )
    }
    className="
      mt-2
      text-sm
      font-medium
    "
  >
    Load more replies
  </button>

)}

  </div>

)}
        </div>

      </div>

    </div>
  );
}

export default CommentCard;