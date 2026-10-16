
import { useEffect, useRef } from "react";
import { X, ImagePlus, ChevronDown } from "lucide-react";

import usePostComposerStore from "../../store/usePostComposerStore";
import LocationPickerModal from "../../components/LocationPickerModal";

import PostMediaPreview from "../../components/createPost/PostMediaPreview";
import PostTypePicker from "../../components/createPost/PostTypePicker";
import CreatePostFooter from "../../components/createPost/CreatePostFooter";
import useCreatePost from "../../hooks/createPost/useCreatePost";

function CreatePostModal({
  onPostCreated,
  onUploadStateChange,
}) {
  const {
    isOpen,
    selectedMedia,
    closeComposer,
    removeMedia,
    openWithMedia,
  } = usePostComposerStore();

  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

  const {
    postType,
    setPostType,
    showPostTypes,
    setShowPostTypes,
    showLocationPicker,
    setShowLocationPicker,
    selectedLocation,
    setSelectedLocation,
    postText,
    setPostText,
    isSubmitting,
    postError,
    setPostError,
    uploadProgress,
    handleCreatePost,
  } = useCreatePost({
    onPostCreated,
    onUploadStateChange,
  });

  useEffect(() => {
    if (!isOpen) return;

    const timer = setTimeout(() => {
      textareaRef.current?.focus();
    }, 150);

    return () => clearTimeout(timer);
  }, [isOpen]);

  const handleMediaClick = () => {
    fileInputRef.current?.click();
  };

  const handleMediaChange = (event) => {
    const files = Array.from(event.target.files || []);

    if (!files.length) return;

    openWithMedia(files);
    event.target.value = "";
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-end justify-center bg-black/40 p-0 backdrop-blur-sm lg:items-center lg:p-6"
      onClick={closeComposer}
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="animate-in flex h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl border border-gray-200 bg-white lg:h-auto lg:max-h-[90vh] lg:max-w-[740px] lg:rounded-3xl dark:border-gray-800 dark:bg-black"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5 dark:border-gray-800">
          <h2 className="text-xl font-bold">Create Post</h2>

          <button
            onClick={closeComposer}
            className="flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-gray-100 dark:hover:bg-neutral-900"
          >
            <X size={22} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          <textarea
            ref={textareaRef}
            value={postText}
            onChange={(event) => {
              setPostText(event.target.value);
              setPostError("");
            }}
            placeholder="What do you want to share?"
            className="min-h-[140px] w-full resize-none bg-transparent text-lg outline-none placeholder:text-gray-400 dark:placeholder:text-gray-500"
          />

          {/* Add media */}
          <div className="mt-4">
            <button
              type="button"
              onClick={handleMediaClick}
              disabled={isSubmitting}
              className="flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-sm font-medium transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:hover:bg-neutral-900"
            >
              <ImagePlus size={20} className="text-red-600" />
              <span>Add photos or videos</span>
            </button>

            <input
              ref={fileInputRef}
              hidden
              multiple
              type="file"
              accept="image/*,video/*"
              onChange={handleMediaChange}
            />
          </div>

          <PostMediaPreview
            selectedMedia={selectedMedia}
            removeMedia={removeMedia}
            isSubmitting={isSubmitting}
          />

          <PostTypePicker
            postType={postType}
            setPostType={setPostType}
            showPostTypes={showPostTypes}
            setShowPostTypes={setShowPostTypes}
            isSubmitting={isSubmitting}
          />

          {/* Location */}
          <div className="mt-6">
            <p className="mb-2 text-sm font-medium">Location</p>

            <button
              type="button"
              onClick={() => setShowLocationPicker(true)}
              disabled={isSubmitting}
              className="flex w-full items-center justify-between rounded-xl border border-gray-200 bg-white px-4 py-3 dark:border-gray-700 dark:bg-neutral-900"
            >
              <div className="flex items-center gap-2">
                <span>📍</span>
                <span>
                  {selectedLocation
                    ? selectedLocation.name
                    : "Select location"}
                </span>
              </div>

              <ChevronDown size={18} />
            </button>
          </div>
        </div>

        <CreatePostFooter
          isSubmitting={isSubmitting}
          selectedMedia={selectedMedia}
          uploadProgress={uploadProgress}
          postError={postError}
          handleCreatePost={handleCreatePost}
        />
      </div>

      <LocationPickerModal
        open={showLocationPicker}
        onClose={() => setShowLocationPicker(false)}
        onSelect={(location) => {
          setSelectedLocation(location);
          setShowLocationPicker(false);
        }}
      />
    </div>
  );
}

export default CreatePostModal;
