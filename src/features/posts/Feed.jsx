import { useEffect, useState } from "react";

import PostComposer from "./PostComposer";
import PostCard from "./PostCard";
import api from "../../lib/axios";
import Card from "../../components/ui/Card";
import CreatePostModal from "./CreatePostModal";
import usePostComposerStore from "../../store/usePostComposerStore";

function Feed() {
  const openComposer = usePostComposerStore(
      (state) => state.openComposer
    );

  const openWithMedia = usePostComposerStore(
      (state) => state.openWithMedia
    );

  const [posts, setPosts] = useState([]);
  const [isFeedMuted, setIsFeedMuted] = useState(true);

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

  const handlePostCreated = (newPost) => {
    setPosts((currentPosts) => [
      newPost,
      ...currentPosts,
    ]);
  };
  return (
    <Card className="space-y-1 px-0">

      {/* Desktop Composer */}
      <div className="hidden md:block">
        <PostComposer
          onOpenComposer={openComposer}
          onFilesSelected={openWithMedia}
      />
      </div>

      <CreatePostModal
        onPostCreated={handlePostCreated}
      />

      {/* Feed Posts */}
       {posts.map((post) => (
           <PostCard key={post._id} post={post}  
           isFeedMuted={isFeedMuted}
           setIsFeedMuted={setIsFeedMuted} />
        ))}
    </Card>
  );
}

export default Feed;

