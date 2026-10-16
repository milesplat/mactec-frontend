
import { useEffect, useState } from "react";
import usePostComposerStore from "../../store/usePostComposerStore";
import useAuthStore from "../../store/useAuthStore";
import api from "../../lib/axios";
import { uploadMedia } from "../../utils/createPost/postMediaUpload";

export default function useCreatePost({
  onPostCreated,
  onUploadStateChange,
}) {
  const {
    isOpen,
    selectedMedia,
    closeComposer,
    clearMedia,
  } = usePostComposerStore();

  const authUser = useAuthStore((state) => state.user);

  const [postType, setPostType] = useState("general");
  const [showPostTypes, setShowPostTypes] = useState(false);
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [postText, setPostText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [postError, setPostError] = useState("");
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
          params.append(
            "stateCode",
            authUser.location.stateCode,
          );
        }

        const res = await api.get(
          `/locations/by-codes?${params.toString()}`,
        );

        setSelectedLocation(res.data.data);
      } catch (error) {
        console.error(
          "Failed to load default location:",
          error,
        );

        setSelectedLocation(null);
      }
    };

    loadDefaultLocation();
  }, [isOpen, authUser]);

  const handleCreatePost = async () => {
    if (isSubmitting) return;

    const trimmedText = postText.trim();

    if (!trimmedText && selectedMedia.length === 0) {
      setPostError("Add some text or media before posting.");
      return;
    }

    if (!selectedLocation) {
      setPostError("Please select a location.");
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
        selectedLocation.type === "state"
          ? selectedLocation.stateCode
          : null,
    };

    let uploadedMedia = [];

    try {
      setIsSubmitting(true);
      setPostError("");

      const textToPost = trimmedText;
      const postTypeToUse = postType;

      closeComposer();
      clearMedia();

      setPostText("");
      setPostType("general");
      setShowPostTypes(false);
      setShowLocationPicker(false);

      onUploadStateChange?.({
        active: true,
        progress: 0,
        status: "uploading",
        label:
          mediaToUpload.length === 1 &&
          mediaToUpload[0].type === "video"
            ? "Uploading video..."
            : "Uploading media...",
        error: "",
      });

      if (mediaToUpload.length > 0) {
        const signatureResponse = await api.get(
          "/posts/media-upload-signature",
        );

        const signatureData = signatureResponse.data;

        const progressByFile = new Array(
          mediaToUpload.length,
        ).fill(0);

        const updateOverallProgress = (index, progress) => {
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
            status: "uploading",
            label:
              mediaToUpload.length === 1 &&
              mediaToUpload[0].type === "video"
                ? "Uploading video..."
                : "Uploading media...",
          });
        };

        uploadedMedia = [];

        if (mediaToUpload.length === 1) {
          uploadedMedia = await uploadMedia(
            mediaToUpload[0],
            signatureData,
            (progress) =>
              updateOverallProgress(0, progress),
          );

          uploadedMedia = [uploadedMedia];
        } else {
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
                updateOverallProgress(index, progress),
            );

            uploadedMedia.push(uploaded);
          }
        }
      }

      onUploadStateChange?.({
        active: true,
        progress: 100,
        status: "publishing",
        label: "Publishing post...",
      });

      const res = await api.post(
        "/posts",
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

      if (onPostCreated) {
        onPostCreated(createdPost);
      }

      onUploadStateChange?.({
        active: false,
        progress: 100,
        status: "complete",
        label: "",
        error: "",
      });
    } catch (error) {
      console.error("Create post error:", error);

      if (mediaToUpload.length > 0) {
        try {
          const params = new URLSearchParams();

          params.set(
            "countryCode",
            locationToUse.countryCode,
          );

          if (locationToUse.stateCode) {
            params.set(
              "stateCode",
              locationToUse.stateCode,
            );
          }

          const feedResponse = await api.get(
            `/posts?${params.toString()}`,
            {
              withCredentials: true,
            },
          );

          const freshPosts = feedResponse.data.posts || [];

          const uploadedPublicIds = new Set(
            uploadedMedia
              .map((media) => media.publicId)
              .filter(Boolean),
          );

          const recoveredPost = freshPosts.find((post) => {
            const sameUser =
              String(post.user?._id) ===
              String(authUser?._id || authUser?.id);

            const sameMedia = post.media?.some((media) =>
              uploadedPublicIds.has(media.publicId),
            );

            return sameUser && sameMedia;
          });

          if (recoveredPost) {
            if (onPostCreated) {
              onPostCreated(recoveredPost);
            }

            onUploadStateChange?.({
              active: false,
              progress: 100,
              status: "complete",
              label: "",
              error: "",
            });

            return;
          }
        } catch (verifyError) {
          console.error(
            "Failed to verify post after upload error:",
            verifyError,
          );
        }
      }

      onUploadStateChange?.({
        active: true,
        progress: 100,
        status: "failed",
        label: "Post failed",
        error:
          error.response?.data?.message ||
          error.message ||
          "Posting failed. Please try again later.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    selectedMedia,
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
  };
}
