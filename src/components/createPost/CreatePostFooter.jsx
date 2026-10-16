
export default function CreatePostFooter({
  isSubmitting,
  selectedMedia,
  uploadProgress,
  postError,
  handleCreatePost,
}) {
  return (
    <div className="border-t border-gray-200 p-5 dark:border-gray-800">
      {isSubmitting && selectedMedia.length > 0 && (
        <div className="mb-3">
          <div className="mb-1 flex justify-between text-xs text-gray-500">
            <span>Uploading media...</span>
            <span>{uploadProgress}%</span>
          </div>

          <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-800">
            <div
              className="h-full bg-red-600 transition-all duration-300"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      {postError && (
        <p className="mb-3 text-sm text-red-600">{postError}</p>
      )}

      <button
        type="button"
        onClick={handleCreatePost}
        disabled={isSubmitting}
        className="w-full rounded-xl bg-red-600 py-3 font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting
          ? selectedMedia.length > 0
            ? `Uploading ${uploadProgress}%`
            : "Posting..."
          : "Post"}
      </button>
    </div>
  );
}
