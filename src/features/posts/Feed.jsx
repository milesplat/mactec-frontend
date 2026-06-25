import { useEffect, useState } from "react";

import PostComposer from "./PostComposer";
import PostCard from "./PostCard";
import api from "../../lib/axios";
import Card from "../../components/ui/Card";

function Feed() {
  const [posts, setPosts] = useState([]);

  useEffect(() => {

  const fetchPosts = async () => {

        try {

          const res = await api.get(
            "/posts",
            { withCredentials: true }
          );

          setPosts(res.data.posts);

        } catch (error) {

          console.log(error);

        }

      };

      fetchPosts();

  }, []);
  return (
    <Card className="space-y-1 px-0">

      {/* Desktop Composer */}
      <div className="hidden md:block">
        <PostComposer />
      </div>

      {/* Feed Posts */}
       {posts.map((post) => (
           <PostCard key={post._id} post={post} />
        ))}
    </Card>
  );
}

export default Feed;

