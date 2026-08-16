import { useEffect, useRef, useState } from "react";
import { X, ImagePlus } from "lucide-react";
import { ChevronDown, Check } from "lucide-react";
import usePostComposerStore from "../../store/usePostComposerStore";
import useAuthStore from "../../store/useAuthStore";
import LocationPickerModal from "../../components/LocationPickerModal";
import api from "../../lib/axios";

function CreatePostModal({ onPostCreated }) {
  const POST_TYPES = [
    { value: "general", label: "General" },
    { value: "business", label: "Business" },
    { value: "service", label: "Service" },
    { value: "rental", label: "Rental" },
    { value: "event", label: "Event" },
  ];

  const {
    isOpen,
    selectedMedia,
    closeComposer,
    removeMedia,
    clearMedia,
    openWithMedia,
  } = usePostComposerStore();

  const { authUser } = useAuthStore();

  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

  const [postType, setPostType] = useState("general");
  const [showPostTypes, setShowPostTypes] = useState(false);

  const [showLocationPicker, setShowLocationPicker] =
    useState(false);

  const [selectedLocation, setSelectedLocation] =
    useState(null);

  const [postText, setPostText] = useState("");

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const [postError, setPostError] =
    useState("");

  const [uploadProgress, setUploadProgress] =
    useState(0);

  useEffect(() => {
    if (!authUser) return;

    setSelectedLocation(authUser.location);
  }, [authUser]);

  useEffect(() => {
    if (!isOpen) return;

    const timer = setTimeout(() => {
      textareaRef.current?.focus();
    }, 150);

    return () => clearTimeout(timer);
  }, [isOpen]);

  /*
   * -----------------------------------------
   * MEDIA PICKER
   * -----------------------------------------
   */

  const handleMediaClick = () => {
    fileInputRef.current?.click();
  };

  const handleMediaChange = (e) => {
    const files = Array.from(e.target.files || []);

    if (!files.length) return;

    openWithMedia(files);

    e.target.value = "";
  };

  /*
   * -----------------------------------------
   * CLOUDINARY SIGNATURE
   * -----------------------------------------
   */

  const getUploadSignature = async () => {
    const response = await api.get(
      "/posts/media-upload-signature"
    );

    return response.data;
  };

  /*
   * -----------------------------------------
   * NORMAL DIRECT UPLOAD
   *
   * Used for images.
   * -----------------------------------------
   */

  const uploadImageDirectly = async (
    file,
    signatureData
  ) => {
    const uploadUrl =
      `https://api.cloudinary.com/v1_1/` +
      `${signatureData.cloudName}/image/upload`;

    const formData = new FormData();

    formData.append("file", file);

    formData.append(
      "api_key",
      signatureData.apiKey
    );

    formData.append(
      "timestamp",
      signatureData.timestamp
    );

    formData.append(
      "signature",
      signatureData.signature
    );

    formData.append(
      "folder",
      signatureData.folder
    );

    const response = await fetch(
      uploadUrl,
      {
        method: "POST",
        body: formData,
      }
    );

    if (!response.ok) {
      const errorText =
        await response.text();

      throw new Error(
        `Cloudinary image upload failed: ${errorText}`
      );
    }

    const data =
      await response.json();

    return {
      url: data.secure_url,

      publicId:
        data.public_id,

      type: "image",
    };
  };

  /*
   * -----------------------------------------
   * CHUNKED VIDEO UPLOAD
   *
   * Cloudinary supports manual chunked REST
   * uploads using:
   *
   * X-Unique-Upload-Id
   * Content-Range
   *
   * We use 6 MB chunks.
   * -----------------------------------------
   */

  const uploadVideoChunked = async (
    file,
    signatureData,
    onProgress
  ) => {
    const chunkSize = 6 * 1024 * 1024;

    const totalSize = file.size;

    const uploadId =
      `${Date.now()}-${Math.random()
        .toString(36)
        .slice(2)}`;

    const uploadUrl =
      `https://api.cloudinary.com/v1_1/` +
      `${signatureData.cloudName}/video/upload`;

    let start = 0;

    let finalResult = null;

    while (start < totalSize) {
      const end = Math.min(
        start + chunkSize,
        totalSize
      );

      const chunk = file.slice(
        start,
        end
      );

      const formData = new FormData();

      formData.append(
        "file",
        chunk,
        file.name
      );

      formData.append(
        "api_key",
        signatureData.apiKey
      );

      formData.append(
        "timestamp",
        signatureData.timestamp
      );

      formData.append(
        "signature",
        signatureData.signature
      );

      formData.append(
        "folder",
        signatureData.folder
      );

      const response = await fetch(
        uploadUrl,
        {
          method: "POST",

          headers: {
            "X-Unique-Upload-Id":
              uploadId,

            "Content-Range":
              `bytes ${start}-${end - 1}/${totalSize}`,
          },

          body: formData,
        }
      );

      if (!response.ok) {
        const errorText =
          await response.text();

        throw new Error(
          `Cloudinary video upload failed: ${errorText}`
        );
      }

      const result =
        await response.json();

      finalResult = result;

      const progress =
        Math.round(
          (end / totalSize) * 100
        );

      onProgress(progress);

      start = end;
    }

    if (
      !finalResult ||
      finalResult.done === false
    ) {
      throw new Error(
        "Cloudinary did not complete the video upload."
      );
    }

    return {
      url:
        finalResult.secure_url,

      publicId:
        finalResult.public_id,

      type: "video",
    };
  };

  /*
   * -----------------------------------------
   * UPLOAD ONE MEDIA FILE
   * -----------------------------------------
   */

  const uploadMedia = async (
    media,
    signatureData,
    index,
    total
  ) => {
    if (
      media.file.type.startsWith("video/")
    ) {
      return uploadVideoChunked(
        media.file,
        signatureData,
        (fileProgress) => {
          /*
           * Calculate overall progress when
           * there are multiple media files.
           */
          const completedFiles = index;

          const overallProgress =
            Math.round(
              (
                (
                  completedFiles * 100
                ) +
                fileProgress
              ) / total
            );

          setUploadProgress(
            overallProgress
          );
        }
      );
    }

    const result =
      await uploadImageDirectly(
        media.file,
        signatureData
      );

    const completedProgress =
      Math.round(
        ((index + 1) / total) * 100
      );

    setUploadProgress(
      completedProgress
    );

    return result;
  };

  /*
   * -----------------------------------------
   * CREATE POST
   * -----------------------------------------
   */

  const handleCreatePost = async () => {
    if (isSubmitting) return;

    const trimmedText =
      postText.trim();

    /*
     * Empty post validation
     */
    if (
      !trimmedText &&
      selectedMedia.length === 0
    ) {
      setPostError(
        "Add some text or media before posting."
      );

      return;
    }

    /*
     * Location validation
     */
    if (!selectedLocation) {
      setPostError(
        "Please select a location."
      );

      return;
    }

    try {
      setIsSubmitting(true);
      setPostError("");
      setUploadProgress(0);

      let uploadedMedia = [];

      /*
       * -------------------------------------
       * UPLOAD MEDIA DIRECTLY TO CLOUDINARY
       * -------------------------------------
       */

      if (selectedMedia.length > 0) {
        const signatureData =
          await getUploadSignature();

        /*
         * Upload all selected media.
         *
         * Images can upload normally.
         * Videos use chunked upload.
         */
        uploadedMedia =
          await Promise.all(
            selectedMedia.map(
              (media, index) =>
                uploadMedia(
                  media,
                  signatureData,
                  index,
                  selectedMedia.length
                )
            )
          );
      }

      /*
       * -------------------------------------
       * LOCATION
       * -------------------------------------
       */

      const location = {
        countryCode:
          selectedLocation.countryCode,

        stateCode:
          selectedLocation.type === "state"
            ? selectedLocation.stateCode
            : null,
      };

      /*
       * -------------------------------------
       * CREATE MONGODB POST
       *
       * Only small JSON is sent to Node.
       * The actual media files are NOT sent
       * through Node anymore.
       * -------------------------------------
       */

      const res = await api.post(
        "/posts",
        {
          text:
            trimmedText || undefined,

          postType,

          location,

          media: uploadedMedia,
        },
        {
          withCredentials: true,
        }
      );

      const createdPost =
        res.data.post;

      /*
       * -------------------------------------
       * IMMEDIATELY ADD TO FEED
       * -------------------------------------
       */

      if (onPostCreated) {
        onPostCreated(createdPost);
      }

      /*
       * -------------------------------------
       * RESET COMPOSER
       * -------------------------------------
       */

      setPostText("");

      setPostType("general");

      setShowPostTypes(false);

      setShowLocationPicker(false);

      setSelectedLocation(
        authUser?.location || null
      );

      setUploadProgress(0);

      closeComposer();

    } catch (error) {
      console.error(
        "Create post error:",
        error
      );

      setPostError(
        error.response?.data?.message ||
        error.message ||
        "Failed to create post. Please try again."
      );

    } finally {
      setIsSubmitting(false);
    }
  };

  /*
   * -----------------------------------------
   * MODAL
   * -----------------------------------------
   */

  if (!isOpen) return null;

  return (
    <div
      className="
        fixed
        inset-0
        z-[9999]
        bg-black/40
        backdrop-blur-sm
        flex
        items-end
        lg:items-center
        justify-center
        p-0
        lg:p-6
      "
      onClick={closeComposer}
    >
      <div
        onClick={(e) =>
          e.stopPropagation()
        }
        className="
          w-full
          h-[92vh]

          lg:h-auto
          lg:max-h-[90vh]
          lg:max-w-[740px]

          rounded-t-3xl
          lg:rounded-3xl

          bg-white
          dark:bg-black

          border
          border-gray-200
          dark:border-gray-800

          overflow-hidden

          flex
          flex-col

          animate-in
        "
      >
        {/* Header */}

        <div
          className="
            flex
            items-center
            justify-between

            px-6
            py-5

            border-b
            border-gray-200
            dark:border-gray-800
          "
        >
          <h2 className="text-xl font-bold">
            Create Post
          </h2>

          <button
            onClick={closeComposer}
            className="
              h-10
              w-10

              rounded-full

              hover:bg-gray-100
              dark:hover:bg-neutral-900

              flex
              items-center
              justify-center

              transition
            "
          >
            <X size={22} />
          </button>
        </div>

        {/* Body */}

        <div
          className="
            flex-1

            overflow-y-auto

            px-6
            py-5
          "
        >
          <textarea
            ref={textareaRef}
            value={postText}
            onChange={(e) => {
              setPostText(
                e.target.value
              );

              setPostError("");
            }}
            placeholder="What do you want to share?"
            className="
              w-full

              min-h-[140px]

              resize-none

              bg-transparent

              outline-none

              text-lg

              placeholder:text-gray-400
              dark:placeholder:text-gray-500
            "
          />

          {/* Add media */}

          <div className="mt-4">
            <button
              type="button"
              onClick={handleMediaClick}
              disabled={isSubmitting}
              className="
                flex
                items-center
                gap-2

                rounded-xl

                border
                border-gray-200
                dark:border-gray-700

                px-4
                py-3

                text-sm
                font-medium

                hover:bg-gray-100
                dark:hover:bg-neutral-900

                transition

                disabled:opacity-50
                disabled:cursor-not-allowed
              "
            >
              <ImagePlus
                size={20}
                className="text-red-600"
              />

              <span>
                Add photos or videos
              </span>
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

          {/* ONE MEDIA */}

          {selectedMedia.length === 1 && (
            <div className="mt-5">
              <div className="relative rounded-2xl overflow-hidden">
                {selectedMedia[0].type ===
                "image" ? (
                  <img
                    src={
                      selectedMedia[0].preview
                    }
                    className="
                      w-full
                      max-h-[520px]
                      object-cover
                    "
                    alt=""
                  />
                ) : (
                  <video
                    src={
                      selectedMedia[0].preview
                    }
                    controls
                    className="
                      w-full
                      max-h-[520px]
                      object-cover
                    "
                  />
                )}

                <button
                  type="button"
                  onClick={() =>
                    removeMedia(0)
                  }
                  disabled={isSubmitting}
                  className="
                    absolute
                    top-3
                    right-3

                    h-9
                    w-9

                    rounded-full

                    bg-black/60
                    text-white

                    flex
                    items-center
                    justify-center
                  "
                >
                  <X size={18} />
                </button>
              </div>
            </div>
          )}

          {/* TWO MEDIA */}

          {selectedMedia.length === 2 && (
            <div className="grid grid-cols-2 gap-2 mt-5">
              {selectedMedia.map(
                (media, index) => (
                  <div
                    key={index}
                    className="
                      relative
                      rounded-xl
                      overflow-hidden
                    "
                  >
                    {media.type ===
                    "image" ? (
                      <img
                        src={media.preview}
                        className="
                          w-full
                          h-72
                          object-cover
                        "
                        alt=""
                      />
                    ) : (
                      <video
                        src={media.preview}
                        controls
                        className="
                          w-full
                          h-72
                          object-cover
                        "
                      />
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        removeMedia(index)
                      }
                      disabled={isSubmitting}
                      className="
                        absolute
                        top-2
                        right-2

                        h-8
                        w-8

                        rounded-full

                        bg-black/60
                        text-white

                        flex
                        items-center
                        justify-center
                      "
                    >
                      <X size={16} />
                    </button>
                  </div>
                )
              )}
            </div>
          )}

          {/* THREE MEDIA */}

          {selectedMedia.length === 3 && (
            <div className="flex gap-2 mt-5 h-[420px]">
              <div className="relative w-1/2">
                {selectedMedia[0].type ===
                "image" ? (
                  <img
                    src={
                      selectedMedia[0].preview
                    }
                    className="
                      w-full
                      h-full
                      object-cover
                      rounded-xl
                    "
                    alt=""
                  />
                ) : (
                  <video
                    src={
                      selectedMedia[0].preview
                    }
                    controls
                    className="
                      w-full
                      h-full
                      object-cover
                      rounded-xl
                    "
                  />
                )}

                <button
                  type="button"
                  onClick={() =>
                    removeMedia(0)
                  }
                  disabled={isSubmitting}
                  className="
                    absolute
                    top-2
                    right-2

                    h-8
                    w-8

                    rounded-full

                    bg-black/60
                    text-white

                    flex
                    items-center
                    justify-center
                  "
                >
                  <X size={16} />
                </button>
              </div>

              <div className="w-1/2 flex flex-col gap-2">
                {[1, 2].map((i) => (
                  <div
                    key={i}
                    className="
                      relative
                      h-1/2
                    "
                  >
                    {selectedMedia[i].type ===
                    "image" ? (
                      <img
                        src={
                          selectedMedia[i]
                            .preview
                        }
                        className="
                          w-full
                          h-full
                          object-cover
                          rounded-xl
                        "
                        alt=""
                      />
                    ) : (
                      <video
                        src={
                          selectedMedia[i]
                            .preview
                        }
                        controls
                        className="
                          w-full
                          h-full
                          object-cover
                          rounded-xl
                        "
                      />
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        removeMedia(i)
                      }
                      disabled={isSubmitting}
                      className="
                        absolute
                        top-2
                        right-2

                        h-8
                        w-8

                        rounded-full

                        bg-black/60
                        text-white

                        flex
                        items-center
                        justify-center
                      "
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* FOUR OR MORE MEDIA */}

          {selectedMedia.length >= 4 && (
            <div className="grid grid-cols-2 gap-2 mt-5">
              {selectedMedia.map(
                (media, index) => (
                  <div
                    key={index}
                    className="
                      relative
                    "
                  >
                    {media.type ===
                    "image" ? (
                      <img
                        src={media.preview}
                        className="
                          w-full
                          h-56
                          object-cover
                          rounded-xl
                        "
                        alt=""
                      />
                    ) : (
                      <video
                        src={media.preview}
                        controls
                        className="
                          w-full
                          h-56
                          object-cover
                          rounded-xl
                        "
                      />
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        removeMedia(index)
                      }
                      disabled={isSubmitting}
                      className="
                        absolute
                        top-2
                        right-2

                        h-8
                        w-8

                        rounded-full

                        bg-black/60
                        text-white

                        flex
                        items-center
                        justify-center
                      "
                    >
                      <X size={16} />
                    </button>
                  </div>
                )
              )}
            </div>
          )}

          {/* POST TYPE */}

          <div className="mt-6">
            <p className="text-sm font-medium mb-2">
              Post Type
            </p>

            <button
              type="button"
              onClick={() =>
                setShowPostTypes(
                  (prev) => !prev
                )
              }
              disabled={isSubmitting}
              className="
                w-full

                flex
                items-center
                justify-between

                rounded-xl

                border
                border-gray-200
                dark:border-gray-700

                px-4
                py-3

                bg-white
                dark:bg-neutral-900

                transition
              "
            >
              <span className="capitalize">
                {POST_TYPES.find(
                  (item) =>
                    item.value ===
                    postType
                )?.label}
              </span>

              <ChevronDown
                size={18}
                className={`
                  transition-transform
                  ${
                    showPostTypes
                      ? "rotate-180"
                      : ""
                  }
                `}
              />
            </button>

            {showPostTypes && (
              <div
                className="
                  mt-2

                  rounded-xl

                  border
                  border-gray-200
                  dark:border-gray-700

                  overflow-hidden

                  bg-white
                  dark:bg-neutral-900
                "
              >
                {POST_TYPES.map(
                  (item) => (
                    <button
                      key={
                        item.value
                      }
                      type="button"
                      onClick={() => {
                        setPostType(
                          item.value
                        );

                        setShowPostTypes(
                          false
                        );
                      }}
                      className="
                        w-full

                        flex
                        items-center
                        justify-between

                        px-4
                        py-3

                        hover:bg-gray-100
                        dark:hover:bg-neutral-800

                        transition
                      "
                    >
                      <span>
                        {item.label}
                      </span>

                      {postType ===
                        item.value && (
                        <Check
                          size={18}
                          className="text-red-600"
                        />
                      )}
                    </button>
                  )
                )}
              </div>
            )}
          </div>

          {/* LOCATION */}

          <div className="mt-6">
            <p className="text-sm font-medium mb-2">
              Location
            </p>

            <button
              type="button"
              onClick={() =>
                setShowLocationPicker(
                  true
                )
              }
              disabled={isSubmitting}
              className="
                w-full

                flex
                items-center
                justify-between

                rounded-xl

                border
                border-gray-200
                dark:border-gray-700

                bg-white
                dark:bg-neutral-900

                px-4
                py-3
              "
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

        {/* FOOTER */}

        <div
          className="
            border-t
            border-gray-200
            dark:border-gray-800

            p-5
          "
        >
          {isSubmitting &&
            selectedMedia.length > 0 && (
              <div className="mb-3">
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>
                    Uploading media...
                  </span>

                  <span>
                    {uploadProgress}%
                  </span>
                </div>

                <div className="h-2 w-full rounded-full bg-gray-200 dark:bg-gray-800 overflow-hidden">
                  <div
                    className="
                      h-full
                      bg-red-600
                      transition-all
                      duration-300
                    "
                    style={{
                      width: `${uploadProgress}%`,
                    }}
                  />
                </div>
              </div>
            )}

          {postError && (
            <p className="mb-3 text-sm text-red-600">
              {postError}
            </p>
          )}

          <button
            type="button"
            onClick={handleCreatePost}
            disabled={isSubmitting}
            className="
              w-full

              rounded-xl

              bg-red-600

              text-white

              py-3

              font-semibold

              transition

              hover:bg-red-700

              disabled:opacity-60
              disabled:cursor-not-allowed
            "
          >
            {isSubmitting
              ? selectedMedia.length > 0
                ? `Uploading ${uploadProgress}%`
                : "Posting..."
              : "Post"}
          </button>
        </div>
      </div>

      <LocationPickerModal
        open={showLocationPicker}
        onClose={() =>
          setShowLocationPicker(false)
        }
        onSelect={(location) => {
          setSelectedLocation(
            location
          );

          setShowLocationPicker(
            false
          );
        }}
      />
    </div>
  );
}

export default CreatePostModal;