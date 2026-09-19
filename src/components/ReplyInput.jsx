import { useState } from "react";
import toast from "react-hot-toast";
import useAuthStore from "../store/useAuthStore";
import api from "../lib/axios";
import Avatar from "./Avatar";
import { useNavigate } from "react-router-dom";

function ReplyInput({
  postId,
  parentCommentId,
  onReplyCreated,
}) {

  const user = useAuthStore(
    (state) => state.user
  );
  const navigate = useNavigate();

  const [text, setText] = useState("");
  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const handleReply = async () => {

    if (!text.trim()) return;

    try {

      setIsSubmitting(true);

      toast.loading("Posting reply...", {
        id: "reply-toast",
      });

      const res = await api.post(
        `/comments/${postId}`,
        {
          text,
          parentComment: parentCommentId,
        },
        {
          withCredentials: true,
        }
      );

      toast.success("Reply posted", {
        id: "reply-toast",
      });

      setText("");

      onReplyCreated(res.data.comment);

    } catch (error) {

      console.log(error);

      toast.error("Failed to post reply", {
        id: "reply-toast",
      });

    } finally {

      setIsSubmitting(false);

    }

  };

  return (

    <div className="flex gap-2 mt-3 ml-12">

      <Avatar
              src={user.user?.profilePicture}
              alt={`${user?.firstName || ''} ${user?.lastName || ''}`.trim()}
              className="h-10 w-10 flex-shrink-0"
               onClick={() => navigate("/profile")}
            />

      <div className="flex-1">

        <input
          value={text}
          onChange={(e) =>
            setText(e.target.value)
          }
          placeholder="Write a reply..."
          className="w-full border rounded p-2"
        />

        {text && (
          <div className="flex justify-end mt-2">

            <button
              disabled={isSubmitting}
              onClick={handleReply}
              className="font-medium"
            >
              Reply
            </button>

          </div>
        )}

      </div>

    </div>

  );
}

export default ReplyInput;