import PostCard from '../../features/posts/PostCard';

function ProfilePosts({ loadingPosts, posts, isOwnProfile, handlePostDeleted, isFeedMuted, setIsFeedMuted }) {
  return (
    <div>

            <div className="border-b border-gray-200 px-4 py-4 dark:border-gray-800">

              <h2 className="text-lg font-bold">Posts</h2>

            </div>



            {loadingPosts && posts.length === 0 ? (

              <>

                {[1, 2].map((item) => (

                  <div key={item} className="animate-pulse border-b border-gray-200 px-4 py-4 dark:border-gray-800">

                    <div className="mb-3 flex items-center gap-3">

                      <div className="h-10 w-10 rounded-full bg-gray-200 dark:bg-neutral-800" />



                      <div className="flex-1">

                        <div className="mb-2 h-3 w-32 rounded bg-gray-200 dark:bg-neutral-800" />



                        <div className="h-2 w-20 rounded bg-gray-200 dark:bg-neutral-800" />

                      </div>

                    </div>



                    <div className="mb-3 h-3 w-3/4 rounded bg-gray-200 dark:bg-neutral-800" />



                    <div className="h-64 w-full rounded-xl bg-gray-200 dark:bg-neutral-800" />

                  </div>

                ))}

              </>

            ) : posts.length === 0 ? (

              <div className="px-4 py-16 text-center text-gray-500">

                <p className="text-lg font-medium">No posts yet</p>



                <p className="mt-1 text-sm">

                  {isOwnProfile ? 'Your posts will appear here.' : 'This user has not posted anything yet.'}

                </p>

              </div>

            ) : (

              <div className="min-w-0">

                {posts.map((post) => (

                  <PostCard

                    key={post._id}

                    post={post}

                    isFeedMuted={isFeedMuted}

                    setIsFeedMuted={setIsFeedMuted}

                    onPostDeleted={handlePostDeleted}

                  />

                ))}

              </div>

            )}

          </div>
  );
}

export default ProfilePosts;
