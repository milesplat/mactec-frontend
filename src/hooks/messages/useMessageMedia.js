import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../lib/axios';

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

    if (mediaPreview) URL.revokeObjectURL(mediaPreview);

    setSelectedMedia({ file, type: isVideo ? 'video' : 'image' });
    setMediaPreview(URL.createObjectURL(file));
    event.target.value = '';
  };

  const removeSelectedMedia = () => {
    if (mediaPreview) URL.revokeObjectURL(mediaPreview);
    setSelectedMedia(null);
    setMediaPreview(null);
    setMediaUploadProgress(0);
  };

  const getMediaUploadSignature = async () => {
    const response = await api.get('/posts/media-upload-signature');
    return response.data;
  };

  const uploadImageToCloudinary = async (file, signatureData) => {
    const uploadUrl = `https://api.cloudinary.com/v1_1/${signatureData.cloudName}/image/upload`;
    const formData = new FormData();

    formData.append('file', file);
    formData.append('api_key', signatureData.apiKey);
    formData.append('timestamp', signatureData.timestamp);
    formData.append('signature', signatureData.signature);
    formData.append('folder', signatureData.folder);

    const response = await fetch(uploadUrl, { method: 'POST', body: formData });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Cloudinary image upload failed: ${errorText}`);
    }

    const data = await response.json();
    return { url: data.secure_url, publicId: data.public_id, type: 'image' };
  };

  const uploadVideoToCloudinary = async (file, signatureData) => {
    const chunkSize = 6 * 1024 * 1024;
    const totalSize = file.size;
    const uploadId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const uploadUrl = `https://api.cloudinary.com/v1_1/${signatureData.cloudName}/video/upload`;
    let start = 0;
    let finalResult = null;

    while (start < totalSize) {
      const end = Math.min(start + chunkSize, totalSize);
      const chunk = file.slice(start, end);
      const formData = new FormData();

      formData.append('file', chunk, file.name);
      formData.append('api_key', signatureData.apiKey);
      formData.append('timestamp', signatureData.timestamp);
      formData.append('signature', signatureData.signature);
      formData.append('folder', signatureData.folder);

      const response = await fetch(uploadUrl, {
        method: 'POST',
        headers: {
          'X-Unique-Upload-Id': uploadId,
          'Content-Range': `bytes ${start}-${end - 1}/${totalSize}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Cloudinary video upload failed: ${errorText}`);
      }

      finalResult = await response.json();
      setMediaUploadProgress(Math.round((end / totalSize) * 100));
      start = end;
    }

    if (!finalResult || finalResult.done === false) {
      throw new Error('Cloudinary did not complete the video upload.');
    }

    return { url: finalResult.secure_url, publicId: finalResult.public_id, type: 'video' };
  };

  const uploadSelectedMedia = async () => {
    if (!selectedMedia?.file) return null;

    setMediaUploading(true);
    setMediaUploadProgress(0);

    try {
      const signatureData = await getMediaUploadSignature();

      if (selectedMedia.type === 'video') {
        return await uploadVideoToCloudinary(selectedMedia.file, signatureData);
      }

      const result = await uploadImageToCloudinary(selectedMedia.file, signatureData);
      setMediaUploadProgress(100);
      return result;
    } finally {
      setMediaUploading(false);
    }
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
  };
}

export default useMessageMedia;
