import { useState } from 'react';
import useAuthStore from '../store/useAuthStore';
import toast from "react-hot-toast";
import { SendHorizontal } from "lucide-react";
import api from '../lib/axios';
import { useNavigate } from "react-router-dom";
import Avatar from './Avatar';

function CommentInput({ postId, onCommentCreated }) {
    const user = useAuthStore((state)  => state.user);
    const navigate = useNavigate();

    const [text, setText] = useState("");
    const [isFocused, setIsFocused] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async () => {
        if(!text.trim()) return;

        try {
            setIsSubmitting(true);

            toast.loading("Posting comment...", {id: "comment-toast",});

            const res = await api.post(`/comments/${postId}`,
                { text },
                {withCredentials: true,}
            );

            toast.success("Comment posted", {id: "comment-toast"});

            setText("");
            setIsFocused(false);

            // send comment to parent immediately
            onCommentCreated(res.data.comment);
        } catch (error) {
            console.log(error);

            toast.error("Failed to post comment", {
                id: "comment-toast",
             });
        } finally {

           setIsSubmitting(false);

        }

    }
  return (
    <div className='p-3 flex gap-3 items-center'>
        {/* profile picture */}
        <Avatar
          src={user?.profilePicture}
          alt={`${user?.firstName || ''} ${user?.lastName || ''}`.trim()}
          className="size-10"
          onClick={() => navigate("/profile")}
        />

        <div className="flex-1 min-w-0">

        <div className="flex items-end bg-gray-100 dark:bg-gray-600 rounded-2xl px-4 py-3 w-full">
         
         <textarea
          value={text}
          placeholder="Write a comment..."
          rows={1}
          className="
            flex-1
            bg-transparent
            outline-none
            resize-none
            overflow-hidden
            min-h-6
            max-h-40
          "
          onFocus={() => setIsFocused(true)}
          onChange={(e) => {
            setText(e.target.value);

            e.target.style.height = "auto";
            e.target.style.height = `${e.target.scrollHeight}px`;
          }}
        />

          {(isFocused || text) && (

            <button
              disabled={isSubmitting}
              onClick={handleSubmit}
              className="ml-2 text-red-600"
            >
              <SendHorizontal size={20} />
            </button>

          )}

        </div>

</div>

    </div>
  );
}

export default CommentInput