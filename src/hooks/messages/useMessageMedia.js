import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../lib/axios';

const UPLOAD_TIMEOUT = 300000;
const MAX_MESSAGE_VIDEO_SIZE = 20 * 1024 * 1024;

function useMessageMedia() {
  const [mediaUploading, setMediaUploading] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [mediaPreview, setMediaPreview] = useState(null);
  const [mediaUploadProgress, setMediaUploadProgress] = useState(0);
  const mediaInputRef = useRef(null);

  const handleMediaClick = () => mediaInputRef.current?.click();

  const handleMediaChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const isImage = file.type.startsWith('image/');
    const isVideo = file.type.startsWith('video/');

    if (!isImage && !isVideo) {
      toast.error('Only images and videos are allowed.');
      event.target.value = '';
      return;
    }

    if (isVideo && file.size > MAX_MESSAGE_VIDEO_SIZE) {
  toast.error(
    'Video is too large. Please select a video smaller than 20 MB.',
  );
  event.target.value = '';
  return;
}

    if (mediaPreview) {
      URL.revokeObjectURL(mediaPreview);
    }

    setSelectedMedia({
      file,
      type: isVideo ? 'video' : 'image',
    });

    setMediaPreview(URL.createObjectURL(file));
    setMediaUploadProgress(0);

    event.target.value = '';
  };

  const removeSelectedMedia = (revokePreview = true) => {
    if (revokePreview && mediaPreview) {
      URL.revokeObjectURL(mediaPreview);
    }

    setSelectedMedia(null);
    setMediaPreview(null);
    setMediaUploadProgress(0);
  };

  const getMediaUploadSignature = async () => {
    const response = await api.get('/posts/media-upload-signature');
    return response.data;
  };

  /*
   * Upload using XMLHttpRequest instead of fetch.
   *
   * This gives us:
   * - real upload progress
   * - timeout protection
   * - retry protection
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

    xhr.timeout = UPLOAD_TIMEOUT;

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
          reject(
            new Error('Invalid Cloudinary response.'),
          );
        }

        return;
      }

      const cloudinaryError =
        xhr.getResponseHeader('X-Cld-Error');

      reject(
        new Error(
          cloudinaryError ||
            `Cloudinary upload failed with status ${xhr.status}.`,
        ),
      );
    };

    xhr.onerror = () => {
      reject(
        new Error(
          'Network connection was interrupted while uploading the media.',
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

  const uploadImageToCloudinary = async (
    file,
    signatureData,
  ) => {
    const uploadUrl = `https://api.cloudinary.com/v1_1/${signatureData.cloudName}/image/upload`;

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
      (progress) => {
        setMediaUploadProgress(progress);
      },
    );

    return {
      url: data.secure_url,
      publicId: data.public_id,
      type: 'image',
    };
  };

  const uploadVideoToCloudinary = async (
    file,
    signatureData,
  ) => {
    /*
     * Keep chunked upload for reliability.
     *
     * 10 MB gives us fewer HTTP requests than the old
     * 6 MB chunks while still keeping retries manageable.
     */
    const chunkSize = 20 * 1024 * 1024;

    const totalSize = file.size;

    const uploadId = `${Date.now()}-${Math.random()
      .toString(36)
      .slice(2)}`;

    const uploadUrl = `https://api.cloudinary.com/v1_1/${signatureData.cloudName}/video/upload`;

    let start = 0;
    let finalResult = null;

    while (start < totalSize) {
      const end = Math.min(
        start + chunkSize,
        totalSize,
      );

      const chunk = file.slice(start, end);

      const formData = new FormData();

      formData.append(
        'file',
        chunk,
        file.name,
      );

      formData.append(
        'api_key',
        signatureData.apiKey,
      );

      formData.append(
        'timestamp',
        signatureData.timestamp,
      );

      formData.append(
        'signature',
        signatureData.signature,
      );

      formData.append(
        'folder',
        signatureData.folder,
      );

      const chunkStart = start;
      const chunkSizeActual = end - start;

      finalResult = await uploadWithProgress(
        uploadUrl,
        formData,
        {
          'X-Unique-Upload-Id': uploadId,
          'Content-Range': `bytes ${start}-${end - 1}/${totalSize}`,
        },
        (chunkProgress) => {
          const uploadedBeforeChunk = chunkStart;

          const uploadedInsideChunk =
            (chunkSizeActual * chunkProgress) / 100;

          const overallProgress = Math.round(
            ((uploadedBeforeChunk + uploadedInsideChunk) /
              totalSize) *
              100,
          );

          setMediaUploadProgress(
            Math.min(100, overallProgress),
          );
        },
      );

      start = end;
    }

    if (
      !finalResult ||
      finalResult.done === false
    ) {
      throw new Error(
        'Cloudinary did not complete the video upload.',
      );
    }

    setMediaUploadProgress(100);

    return {
      url: finalResult.secure_url,
      publicId: finalResult.public_id,
      type: 'video',
    };
  };

  const uploadMediaFile = async (file, type) => {
  if (!file) {
    return null;
  }

  setMediaUploading(true);
  setMediaUploadProgress(0);

  try {
    const signatureData = await getMediaUploadSignature();

    if (type === 'video') {
      return await uploadVideoToCloudinary(
        file,
        signatureData,
      );
    }

    return await uploadImageToCloudinary(
      file,
      signatureData,
    );
  } finally {
    setMediaUploading(false);
  }
};

 const uploadSelectedMedia = async () => {
  if (!selectedMedia?.file) {
    return null;
  }

  return uploadMediaFile(
    selectedMedia.file,
    selectedMedia.type,
  );
};

  return {
    mediaInputRef,
    selectedMedia,
    mediaPreview,
    mediaUploading,
    mediaUploadProgress,
    setMediaUploading,
    handleMediaClick,
    handleMediaChange,
    removeSelectedMedia,
    uploadSelectedMedia,
    uploadMediaFile,
  };
}

export default useMessageMedia;