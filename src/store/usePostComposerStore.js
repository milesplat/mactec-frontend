import { create } from "zustand";

const usePostComposerStore = create((set) => ({
  isOpen: false,

  selectedMedia: [],

  openComposer: () =>
    set({
      isOpen: true,
    }),

  openWithMedia: (files) => {
    const media = files.map((file) => ({
        file,
        preview: URL.createObjectURL(file),
        type: file.type.startsWith("video")
        ? "video"
        : "image",
    }));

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
    set((state) => ({
        selectedMedia: state.selectedMedia.filter(
        (_, i) => i !== index
        ),
    })), 
    
    clearMedia: () =>
      set({
        selectedMedia: [],
      }),
}));

export default usePostComposerStore;