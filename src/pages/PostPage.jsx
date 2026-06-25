import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";

import CommentInput from "../components/CommentInput";
import CommentCard from "../components/CommentCard";
import PostCard from "../features/posts/PostCard"
import { ArrowLeft } from "lucide-react";

function PostPage() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comments, setComments] = useState([]);
  const navigate = useNavigate();

  const fetchComments = async () => {

    try {

        const res = await axios.get(
        `http://localhost:5000/api/comments/${id}`
        );

        setComments(res.data.comments);

    } catch (error) {
        toast.error("Failed to load comments");
    }

    };

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/api/posts/${id}`,
          { withCredentials: true }
        );

        setPost(res.data.post);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    const fetchData = async () => {
        await Promise.all([
        fetchPost(),
        fetchComments(),
        ]);
    };

  fetchData();
  }, [id]);

  if (loading) {
    return <div className="p-4">Loading post...</div>;
  }

  if (!post) {
    return <div className="p-4">Post not found</div>;
  }

  return (
    <div className="w-full overflow-hidden relative">
      
      {/* Mobile Back Header */}
<div className="md:hidden fixed top-0 z-30 w-full border-gray-400 bg-white dark:bg-black border-b px-4 py-3">

  <button
    onClick={() => navigate(-1)}
    className="flex items-center font-medium"
  >
    <ArrowLeft size={22} />
  </button>

</div>

      {/* POST */}
      <PostCard post={post} />


      {/* COMMENTS */}
<div className="pb-28">

  {comments.map((comment) => (

    <CommentCard
      key={comment._id}
      comment={comment}
      postId={id}
      onDelete={(commentId) => {
  setComments((prev) =>
    prev.filter(
      (c) => c._id !== commentId
    )
  );

  setPost((prev) => ({
    ...prev,
    commentsCount: Math.max(
      0,
      prev.commentsCount - 1
    ),
  }));

}}
    />

  ))}

</div>

{/* FIXED COMMENT BOX */}
<div
  className="
    fixed
    bottom-0
    md:bottom-0
    w-full
    max-w-xl
    lg:max-w-205.5
    bg-white
    dark:bg-black
    border-t
    border-gray-300
    
  "
>
  

  <CommentInput
    postId={id}
    onCommentCreated={(newComment) => {

      setComments((prev) => [
        newComment,
        ...prev,
      ]);

      setPost((prev) => ({
        ...prev,
        commentsCount: prev.commentsCount + 1,
      }));

    }}
  />

</div>

        
    </div>
  );
}

export default PostPage;