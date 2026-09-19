import { useEffect, useState } from "react";
import api from "../lib/axios";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";

function SavedPostsPage() {

  const navigate = useNavigate();

  const [posts, setPosts] = useState([]);

  const [loading, setLoading] = useState(true);

  useEffect(() => {

    const fetchSavedPosts = async () => {

      try {

        const res = await api.get("/posts/saved-posts");

        setPosts(res.data.posts);

      } catch (error) {

        console.log(error);

        toast.error("Failed to fetch saved posts");

      } finally {

        setLoading(false);

      }

    };

    fetchSavedPosts();

  }, []);

  const handleUnsave = async (postId) => {

    try {

      await api.put(`/posts/${postId}/save`);

      setPosts((prev) =>
        prev.filter((post) => post._id !== postId)
      );

      toast.success("Post removed from saved posts");

    } catch (error) {

      console.log(error);

      toast.error("Failed to remove post");

    }

  };

  if (loading) {

    return (
      <div className="max-w-3xl mx-auto p-6">
        Loading...
      </div>
    );

  }

  return (

    <Card className="max-w-3xl mx-auto px-4 py-6">

      <h1 className="text-3xl font-bold mb-8"> 
        Saved Posts
      </h1>

      {posts.length === 0 ? (

        <div className=" rounded-xl shadow p-6 text-center">
          No saved posts yet
        </div>

      ) : (

        <div className="space-y-5">

          {posts.map((post) => (

            <div
              key={post._id}
              className="bg-white rounded-xl shadow p-5"
            >

              <h2 className="font-bold">
                {post.user?.firstName}{" "}
                {post.user?.otherName ? `${post.user.otherName} ` : ""}
                {post.user?.lastName}
              </h2>

              <p className="mt-3">
                {post.text}
              </p>

              <div className="mt-5">

                <Button
                  onClick={() =>
                    navigate(`/post/${post._id}`)
                  }
                  className="bg-red-600 mr-4 text-white px-4 py-2 rounded-3xl"
                >
                  View Post
                </Button>

                <Button
                  onClick={() =>
                    handleUnsave(post._id)
                  }
                  className="border border-red-600 text-red-600 px-4 py-2 rounded-3xl"
                >
                  Unsave
                </Button>

              </div>

            </div>

          ))}

        </div>

      )}

    </Card>

  );
}

export default SavedPostsPage;