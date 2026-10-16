function PostCardContent({ post, navigate }) {
  return (
      <div onClick={() => navigate(`/post/${post._id}`)} className="mx-4 mt-4 cursor-pointer">

        <p className="leading-relaxed">{post.text}</p>

      </div>
  );
}

export default PostCardContent;
