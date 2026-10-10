import { useEffect, useRef, useState } from 'react';
import { X, ImagePlus } from 'lucide-react';
import { ChevronDown, Check } from 'lucide-react';
import usePostComposerStore from '../../store/usePostComposerStore';
import useAuthStore from '../../store/useAuthStore';
import LocationPickerModal from '../../components/LocationPickerModal';
import api from '../../lib/axios';
function CreatePostModal({ onPostCreated, onUploadStateChange,}) {
  const POST_TYPES = [
    { value: 'general', label: 'General' },
    { value: 'business', label: 'Business' },
    { value: 'service', label: 'Service' },
    { value: 'rental', label: 'Rental' },
    { value: 'event', label: 'Event' },
  ];
  const { isOpen, selectedMedia, closeComposer, removeMedia, clearMedia, openWithMedia } = usePostComposerStore();
  const authUser = useAuthStore((state) => state.user);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);
  const [postType, setPostType] = useState('general');
  const [showPostTypes, setShowPostTypes] = useState(false);
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [postText, setPostText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [postError, setPostError] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  useEffect(() => {
    if (!isOpen) return;
    const loadDefaultLocation = async () => {
      if (!authUser?.location?.countryCode) {
        setSelectedLocation(null);
        return;
      }
      try {
        const params = new URLSearchParams({
          countryCode: authUser.location.countryCode,
        });
        if (authUser.location.stateCode) {
          params.append('stateCode', authUser.location.stateCode);
        }
        const res = await api.get(`/locations/by-codes?${params.toString()}`);
        setSelectedLocation(res.data.data);
      } catch (error) {
        console.error('Failed to load default location:', error);
        setSelectedLocation(null);
      }
    };
    loadDefaultLocation();
  }, [isOpen, authUser]);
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
    e.target.value = '';
  };
  /*
   * -----------------------------------------
   * CLOUDINARY SIGNATURE
   * -----------------------------------------
   */
  const getUploadSignature = async () => {
    const response = await api.get('/posts/media-upload-signature');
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
  signatureData,
  onProgress,
) => {
  const uploadUrl =
    `https://api.cloudinary.com/v1_1/` +
    `${signatureData.cloudName}/image/upload`;
  const formData = new FormData();
  formData.append('file', file);
  formData.append('api_key', signatureData.apiKey);
  formData.append('timestamp', signatureData.timestamp);
  formData.append('signature', signatureData.signature);
  formData.append('folder', signatureData.folder);
  const data = await uploadWithProgress(
    uploadUrl,
    formData,
    {},
    onProgress,
  );
  return {
    url: data.secure_url,
    publicId: data.public_id,
    type: 'image',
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
  const uploadWithProgress = (
  url,
  formData,
  headers = {},
  onProgress,
) =>
  new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', url, true);
    Object.entries(headers).forEach(([key, value]) => {
      xhr.setRequestHeader(key, value);
    });
    xhr.timeout = 300000;
    xhr.upload.onprogress = (event) => {
      if (!event.lengthComputable) return;
      const progress = Math.round(
        (event.loaded / event.total) * 100,
      );
      onProgress?.(progress);
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          resolve(JSON.parse(xhr.responseText));
        } catch {
          reject(new Error('Invalid Cloudinary response.'));
        }
        return;
      }
      reject(
        new Error(
          `Cloudinary upload failed with status ${xhr.status}.`,
        ),
      );
    };
    xhr.onerror = () => {
      reject(
        new Error(
          'Network connection was interrupted while uploading media.',
        ),
      );
    };
    xhr.ontimeout = () => {
      reject(
        new Error(
          'Media upload timed out. Please try again.',
        ),
      );
    };
    xhr.send(formData);
  });
  const uploadVideoChunkWithRetry = async (
  uploadUrl,
  formData,
  headers,
  onProgress,
  maxRetries = 2,
) => {
  let lastError;
  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    try {
      return await uploadWithProgress(
        uploadUrl,
        formData,
        headers,
        onProgress,
      );
    } catch (error) {
      lastError = error;
      if (attempt === maxRetries) {
        throw lastError;
      }
      console.warn(
        `Video chunk upload interrupted. Retrying (${attempt + 1}/${maxRetries})...`,
        error,
      );
      await new Promise((resolve) => {
        setTimeout(resolve, 1500 * (attempt + 1));
      });
    }
  }
  throw lastError;
};
const uploadVideoChunked = async (
  file,
  signatureData,
  onProgress,
) => {
  const chunkSize = 20 * 1024 * 1024;
  const totalSize = file.size;
  const uploadId = `${Date.now()}-${Math.random()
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
      totalSize,
    );
    const chunk = file.slice(start, end);
    const formData = new FormData();
    formData.append('file', chunk, file.name);
    formData.append('api_key', signatureData.apiKey);
    formData.append('timestamp', signatureData.timestamp);
    formData.append('signature', signatureData.signature);
    formData.append('folder', signatureData.folder);
    const chunkStart = start;
    const currentChunkSize = end - start;
    finalResult = await uploadVideoChunkWithRetry(
      uploadUrl,
      formData,
      {
        'X-Unique-Upload-Id': uploadId,
        'Content-Range': `bytes ${start}-${end - 1}/${totalSize}`,
      },
      (chunkProgress) => {
        const uploadedBeforeChunk = chunkStart;
        const uploadedInsideChunk =
          (currentChunkSize * chunkProgress) / 100;
        const overallProgress = Math.round(
          ((uploadedBeforeChunk + uploadedInsideChunk) /
            totalSize) *
            100,
        );
        onProgress?.(Math.min(100, overallProgress));
      },
    );
    start = end;
  }
  if (!finalResult || finalResult.done === false) {
    throw new Error(
      'Cloudinary did not complete the video upload.',
    );
  }
  onProgress?.(100);
  return {
    url: finalResult.secure_url,
    publicId: finalResult.public_id,
    type: 'video',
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
  onProgress,
) => {
  if (media.file.type.startsWith('video/')) {
    return uploadVideoChunked(
      media.file,
      signatureData,
      onProgress,
    );
  }
  return uploadImageDirectly(
    media.file,
    signatureData,
    onProgress,
  );
};
  /*
   * -----------------------------------------
   * CREATE POST
   * -----------------------------------------
   */
  const handleCreatePost = async () => {
  if (isSubmitting) return;
  const trimmedText = postText.trim();
  if (!trimmedText && selectedMedia.length === 0) {
    setPostError('Add some text or media before posting.');
    return;
  }
  if (!selectedLocation) {
    setPostError('Please select a location.');
    return;
  }
  const mediaToUpload = selectedMedia.map((media) => ({
    file: media.file,
    type: media.type,
  }));
  const locationToUse = {
    name: selectedLocation.name,
    countryCode: selectedLocation.countryCode,
    stateCode:
      selectedLocation.type === 'state'
        ? selectedLocation.stateCode
        : null,
  };
      let uploadedMedia = [];
  try {
    setIsSubmitting(true);
    setPostError('');
    /*
     * IMPORTANT:
     * Copy everything needed BEFORE closing the modal.
     */
    const textToPost = trimmedText;
    const postTypeToUse = postType;
    /*
     * Close the modal immediately.
     */
    closeComposer();
    /*
     * Clear the selected media from the composer.
     * The File objects are still safely held by mediaToUpload.
     */
    clearMedia();
    setPostText('');
    setPostType('general');
    setShowPostTypes(false);
    setShowLocationPicker(false);
    /*
     * Start feed-level upload indicator.
     */
    onUploadStateChange?.({
      active: true,
      progress: 0,
      status: 'uploading',
      label:
        mediaToUpload.length === 1 &&
        mediaToUpload[0].type === 'video'
          ? 'Uploading video...'
          : 'Uploading media...',
      error: '',
    });
    /*
     * -----------------------------------------
     * UPLOAD MEDIA
     * -----------------------------------------
     */
    if (mediaToUpload.length > 0) {
      const signatureData = await getUploadSignature();
      const progressByFile = new Array(
        mediaToUpload.length,
      ).fill(0);
      const updateOverallProgress = (
        index,
        progress,
      ) => {
        progressByFile[index] = progress;
        const overallProgress = Math.round(
          progressByFile.reduce(
            (total, value) => total + value,
            0,
          ) / progressByFile.length,
        );
        onUploadStateChange?.({
          active: true,
          progress: overallProgress,
          status: 'uploading',
          label:
            mediaToUpload.length === 1 &&
            mediaToUpload[0].type === 'video'
              ? 'Uploading video...'
              : 'Uploading media...',
        });
      };
    uploadedMedia = [];
if (mediaToUpload.length === 1) {
  /*
   * SINGLE MEDIA
   *
   * Keep the existing single-file upload path.
   */
  uploadedMedia = await uploadMedia(
    mediaToUpload[0],
    signatureData,
    (progress) =>
      updateOverallProgress(
        0,
        progress,
      ),
  );
  uploadedMedia = [uploadedMedia];
} else {
  /*
   * MULTIPLE MEDIA
   *
   * Upload one file completely before starting
   * the next one. This prevents multiple large
   * video uploads from competing for bandwidth.
   */
  for (
    let index = 0;
    index < mediaToUpload.length;
    index += 1
  ) {
    const media = mediaToUpload[index];
    const uploaded = await uploadMedia(
      media,
      signatureData,
      (progress) =>
        updateOverallProgress(
          index,
          progress,
        ),
    );
    uploadedMedia.push(uploaded);
  }
}
    }
    /*
     * Cloudinary is finished.
     * Now create the MongoDB post.
     */
    onUploadStateChange?.({
      active: true,
      progress: 100,
      status: 'publishing',
      label: 'Publishing post...',
    });
    const res = await api.post(
      '/posts',
      {
        text: textToPost || undefined,
        postType: postTypeToUse,
        location: locationToUse,
        media: uploadedMedia,
      },
      {
        withCredentials: true,
      },
    );
    const createdPost = res.data.post;
    /*
     * Add the real post to the feed immediately.
     */
    if (onPostCreated) {
      onPostCreated(createdPost);
    }
    /*
     * Remove upload indicator.
     */
    onUploadStateChange?.({
      active: false,
      progress: 100,
      status: 'complete',
      label: '',
      error: '',
    });
  } catch (error) {
    console.error('Create post error:', error);
    /*
     * If Cloudinary already succeeded, the /posts request
     * may have reached the backend even if its response
     * was lost. We do NOT immediately tell the user
     * "Failed" until we check the feed.
     */
    if (mediaToUpload.length > 0) {
      try {
        const params = new URLSearchParams();
        params.set(
          'countryCode',
          locationToUse.countryCode,
        );
        if (locationToUse.stateCode) {
          params.set(
            'stateCode',
            locationToUse.stateCode,
          );
        }
        const feedResponse = await api.get(
          `/posts?${params.toString()}`,
          {
            withCredentials: true,
          },
        );
        const freshPosts =
          feedResponse.data.posts || [];
        const uploadedPublicIds = new Set(
          uploadedMedia
            .map((media) => media.publicId)
            .filter(Boolean),
        );
        const recoveredPost = freshPosts.find(
          (post) => {
            const sameUser =
              String(post.user?._id) ===
              String(
                authUser?._id ||
                  authUser?.id,
              );
            const sameMedia =
              post.media?.some((media) =>
                uploadedPublicIds.has(
                  media.publicId,
                ),
              );
            return sameUser && sameMedia;
          },
        );
        if (recoveredPost) {
          if (onPostCreated) {
            onPostCreated(recoveredPost);
          }
          onUploadStateChange?.({
            active: false,
            progress: 100,
            status: 'complete',
            label: '',
            error: '',
          });
          return;
        }
      } catch (verifyError) {
        console.error(
          'Failed to verify post after upload error:',
          verifyError,
        );
      }
    }
    onUploadStateChange?.({
      active: true,
      progress: 100,
      status: 'failed',
      label: 'Post failed',
      error:
        error.response?.data?.message ||
        error.message ||
        'Posting failed. Please try again later.',
    });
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
      className="fixed inset-0 z-[9999] flex items-end justify-center bg-black/40 p-0 backdrop-blur-sm lg:items-center lg:p-6"
      onClick={closeComposer}
    >
      <div
        onClick={(e) => e.stopPropagation()}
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
            onChange={(e) => {
              setPostText(e.target.value);
              setPostError('');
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
          {/* ONE MEDIA */}
          {selectedMedia.length === 1 && (
            <div className="mt-5">
              <div className="relative overflow-hidden rounded-2xl">
                {selectedMedia[0].type === 'image' ? (
                  <img src={selectedMedia[0].preview} className="max-h-[520px] w-full object-cover" alt="" />
                ) : (
                  <video src={selectedMedia[0].preview} controls className="max-h-[520px] w-full object-cover" />
                )}
                <button
                  type="button"
                  onClick={() => removeMedia(0)}
                  disabled={isSubmitting}
                  className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
          )}
          {/* TWO MEDIA */}
          {selectedMedia.length === 2 && (
            <div className="mt-5 grid grid-cols-2 gap-2">
              {selectedMedia.map((media, index) => (
                <div key={index} className="relative overflow-hidden rounded-xl">
                  {media.type === 'image' ? (
                    <img src={media.preview} className="h-72 w-full object-cover" alt="" />
                  ) : (
                    <video src={media.preview} controls className="h-72 w-full object-cover" />
                  )}
                  <button
                    type="button"
                    onClick={() => removeMedia(index)}
                    disabled={isSubmitting}
                    className="absolute top-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white"
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
          {/* THREE MEDIA */}
          {selectedMedia.length === 3 && (
            <div className="mt-5 flex h-[420px] gap-2">
              <div className="relative w-1/2">
                {selectedMedia[0].type === 'image' ? (
                  <img src={selectedMedia[0].preview} className="h-full w-full rounded-xl object-cover" alt="" />
                ) : (
                  <video src={selectedMedia[0].preview} controls className="h-full w-full rounded-xl object-cover" />
                )}
                <button
                  type="button"
                  onClick={() => removeMedia(0)}
                  disabled={isSubmitting}
                  className="absolute top-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="flex w-1/2 flex-col gap-2">
                {[1, 2].map((i) => (
                  <div key={i} className="relative h-1/2">
                    {selectedMedia[i].type === 'image' ? (
                      <img src={selectedMedia[i].preview} className="h-full w-full rounded-xl object-cover" alt="" />
                    ) : (
                      <video
                        src={selectedMedia[i].preview}
                        controls
                        className="h-full w-full rounded-xl object-cover"
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => removeMedia(i)}
                      disabled={isSubmitting}
                      className="absolute top-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white"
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
            <div className="mt-5 grid grid-cols-2 gap-2">
              {selectedMedia.map((media, index) => (
                <div key={index} className="relative">
                  {media.type === 'image' ? (
                    <img src={media.preview} className="h-56 w-full rounded-xl object-cover" alt="" />
                  ) : (
                    <video src={media.preview} controls className="h-56 w-full rounded-xl object-cover" />
                  )}
                  <button
                    type="button"
                    onClick={() => removeMedia(index)}
                    disabled={isSubmitting}
                    className="absolute top-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white"
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
          {/* POST TYPE */}
          <div className="mt-6">
            <p className="mb-2 text-sm font-medium">Post Type</p>
            <button
              type="button"
              onClick={() => setShowPostTypes((prev) => !prev)}
              disabled={isSubmitting}
              className="flex w-full items-center justify-between rounded-xl border border-gray-200 bg-white px-4 py-3 transition dark:border-gray-700 dark:bg-neutral-900"
            >
              <span className="capitalize">{POST_TYPES.find((item) => item.value === postType)?.label}</span>
              <ChevronDown size={18} className={`transition-transform ${showPostTypes ? 'rotate-180' : ''} `} />
            </button>
            {showPostTypes && (
              <div className="mt-2 overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-neutral-900">
                {POST_TYPES.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => {
                      setPostType(item.value);
                      setShowPostTypes(false);
                    }}
                    className="flex w-full items-center justify-between px-4 py-3 transition hover:bg-gray-100 dark:hover:bg-neutral-800"
                  >
                    <span>{item.label}</span>
                    {postType === item.value && <Check size={18} className="text-red-600" />}
                  </button>
                ))}
              </div>
            )}
          </div>
          {/* LOCATION */}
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
                <span>{selectedLocation ? selectedLocation.name : 'Select location'}</span>
              </div>
              <ChevronDown size={18} />
            </button>
          </div>
        </div>
        {/* FOOTER */}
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
                  style={{
                    width: `${uploadProgress}%`,
                  }}
                />
              </div>
            </div>
          )}
          {postError && <p className="mb-3 text-sm text-red-600">{postError}</p>}
          <button
            type="button"
            onClick={handleCreatePost}
            disabled={isSubmitting}
            className="w-full rounded-xl bg-red-600 py-3 font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (selectedMedia.length > 0 ? `Uploading ${uploadProgress}%` : 'Posting...') : 'Post'}
          </button>
        </div>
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