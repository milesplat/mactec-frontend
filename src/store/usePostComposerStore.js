
import { create } from "zustand";

function createMediaEntry(file) {
  return {
    file,
    preview: URL.createObjectURL(file),
    type: file.type.startsWith("video/")
      ? "video"
      : "image",
  };
}

const usePostComposerStore = create((set) => ({
  isOpen: false,

  selectedMedia: [],

  openComposer: () =>
    set({
      isOpen: true,
    }),

  openWithMedia: (files) => {
    const media = files.map(createMediaEntry);

    set({
      isOpen: true,
      selectedMedia: media,
    });
  },

  // Restore saved File objects after a page refresh.
  restoreMedia: (files) => {
    const media = files.map(createMediaEntry);

    set({
      isOpen: true,
      selectedMedia: media,
    });
  },

  closeComposer: () =>
    set({
      isOpen: false,
      selectedMedia: [],
    }),

  removeMedia: (index) =>
    set((state) => {
      const mediaToRemove = state.selectedMedia[index];

      if (mediaToRemove?.preview) {
        URL.revokeObjectURL(mediaToRemove.preview);
      }

      return {
        selectedMedia: state.selectedMedia.filter(
          (_, i) => i !== index
        ),
      };
    }),

  clearMedia: () =>
    set((state) => {
      state.selectedMedia.forEach((media) => {
        if (media.preview) {
          URL.revokeObjectURL(media.preview);
        }
      });

      return {
        selectedMedia: [],
      };
    }),
}));

export default usePostComposerStore;
