import { useState } from 'react';
import useAuthStore from '../store/useAuthStore';
import toast from 'react-hot-toast';
import { SendHorizontal } from 'lucide-react';
import api from '../lib/axios';
import { useNavigate } from 'react-router-dom';
import Avatar from './Avatar';

function CommentInput({ postId, onCommentCreated }) {
  const user = useAuthStore((state) => state.user);
  const navigate = useNavigate();

  const [text, setText] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!text.trim()) return;

    try {
      setIsSubmitting(true);

      toast.loading('Posting comment...', { id: 'comment-toast' });

      const res = await api.post(`/comments/${postId}`, { text }, { withCredentials: true });

      toast.success('Comment posted', { id: 'comment-toast' });

      setText('');
      setIsFocused(false);

      // send comment to parent immediately
      onCommentCreated(res.data.comment);
    } catch (error) {
      console.log(error);

      toast.error('Failed to post comment', {
        id: 'comment-toast',
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  return (
    <div className="flex items-center gap-3 p-3">
      {/* profile picture */}
      <Avatar
        src={user?.profilePicture}
        alt={`${user?.firstName || ''} ${user?.lastName || ''}`.trim()}
        className="size-10"
        onClick={() => navigate('/profile')}
      />

      <div className="min-w-0 flex-1">
        <div className="flex w-full items-end rounded-2xl bg-gray-100 px-4 py-3 dark:bg-gray-600">
          <textarea
            value={text}
            placeholder="Write a comment..."
            rows={1}
            className="max-h-40 min-h-6 flex-1 resize-none overflow-hidden bg-transparent outline-none"
            onFocus={() => setIsFocused(true)}
            onChange={(e) => {
              setText(e.target.value);

              e.target.style.height = 'auto';
              e.target.style.height = `${e.target.scrollHeight}px`;
            }}
          />

          {(isFocused || text) && (
            <button disabled={isSubmitting} onClick={handleSubmit} className="ml-2 text-red-600">
              <SendHorizontal size={20} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default CommentInput;
