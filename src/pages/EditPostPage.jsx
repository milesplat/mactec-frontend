import { useLocation, useNavigate } from "react-router-dom"
import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import api from "../lib/axios";
import EditPostForm from "../features/posts/EditPostForm";

function EditPostPage() {
  const navigate = useNavigate();
  const { postId } = useParams();
  const location = useLocation();
  const [post, setPost] = useState( location.state?.post || null );  

  useEffect(() => {
    const fetchPost = async () => {
        try {
            const res = await api.get(`/posts/${postId}`);

            setPost(res.data.post);
        } catch (error) {
            console.log(error)
        }
    }

     if (!location.state?.post) {
  fetchPost();
}
  }, [postId])
  return (
    <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-5 border-b p-4">
            <button 
             onClick={() => navigate (-1)}
            >
                <ArrowLeft size={24}/>
            </button>

            <h1 className="text-xl font-bold">
              Edit Post
           </h1>

        </div>

        {post ? (
            <EditPostForm  post={post}/>
            ) : (
            <div className="p-4">
                Loading...
            </div>
        )}

    </div>
  )
}

export default EditPostPage