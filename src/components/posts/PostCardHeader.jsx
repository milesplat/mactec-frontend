import Avatar from '../Avatar';
import PostMenu from '../PostMenu';
import { formatDistanceToNow } from 'date-fns';

function PostCardHeader({ post, navigate, locationLabel, isOwner, handleDelete }) {
  return (
      <div className="flex items-center">

        {/* Profile info */}

        <div

          onClick={() => navigate(`/profile/${post.user?._id}`)}

          className="ml-4 flex cursor-pointer items-center gap-3"

        >

          <Avatar

            src={post.user?.profilePicture}

            alt={`${post.user?.firstName || ''} ${post.user?.lastName || ''}`.trim()}

            className="h-10 w-10 flex-shrink-0"

            onClick={() => navigate(`/profile/${post.user?._id}`)}

          />

          <div>

            <h3 className="text-base font-semibold">

              {post.user?.firstName} {post.user?.otherName ? `${post.user.otherName} ` : ''}

              {post.user?.lastName}

            </h3>

            <p className="text-sm text-gray-500">

              {formatDistanceToNow(new Date(post.createdAt), {

                addSuffix: true,

              })}

            </p>

          </div>

        </div>

        <div onClick={() => navigate(`/post/${post._id}`)} className="h-12 flex-1 cursor-pointer" />

        {/* Right section */}

        <div className="mr-4 flex items-center gap-3">

          {/* Location */}

          <div

            onClick={() => navigate(`/post/${post._id}`)}

            className="flex cursor-pointer items-center gap-1 text-xs text-gray-500"

          >

            📍 {locationLabel}

          </div>

          {/* Menu */}

          <PostMenu isOwner={isOwner} onDelete={handleDelete} postId={post._id} post={post} />

        </div>

      </div>
  );
}

export default PostCardHeader;
