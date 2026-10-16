
export const uploadWithProgress = (
  url,
  formData,
  headers = {},
  onProgress,
) =>
  new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    xhr.open("POST", url, true);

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
          reject(new Error("Invalid Cloudinary response."));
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
          "Network connection was interrupted while uploading media.",
        ),
      );
    };

    xhr.ontimeout = () => {
      reject(
        new Error("Media upload timed out. Please try again."),
      );
    };

    xhr.send(formData);
  });

export const uploadImageDirectly = async (
  file,
  signatureData,
  onProgress,
) => {
  const uploadUrl =
    `https://api.cloudinary.com/v1_1/` +
    `${signatureData.cloudName}/image/upload`;

  const formData = new FormData();

  formData.append("file", file);
  formData.append("api_key", signatureData.apiKey);
  formData.append("timestamp", signatureData.timestamp);
  formData.append("signature", signatureData.signature);
  formData.append("folder", signatureData.folder);

  const data = await uploadWithProgress(
    uploadUrl,
    formData,
    {},
    onProgress,
  );

  return {
    url: data.secure_url,
    publicId: data.public_id,
    type: "image",
  };
};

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

export const uploadVideoChunked = async (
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
    const end = Math.min(start + chunkSize, totalSize);
    const chunk = file.slice(start, end);

    const formData = new FormData();

    formData.append("file", chunk, file.name);
    formData.append("api_key", signatureData.apiKey);
    formData.append("timestamp", signatureData.timestamp);
    formData.append("signature", signatureData.signature);
    formData.append("folder", signatureData.folder);

    const chunkStart = start;
    const currentChunkSize = end - start;

    finalResult = await uploadVideoChunkWithRetry(
      uploadUrl,
      formData,
      {
        "X-Unique-Upload-Id": uploadId,
        "Content-Range": `bytes ${start}-${end - 1}/${totalSize}`,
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
      "Cloudinary did not complete the video upload.",
    );
  }

  onProgress?.(100);

  return {
    url: finalResult.secure_url,
    publicId: finalResult.public_id,
    type: "video",
  };
};

export const uploadMedia = async (
  media,
  signatureData,
  onProgress,
) => {
  if (media.file.type.startsWith("video/")) {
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
