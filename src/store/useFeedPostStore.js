import { create } from 'zustand';

const useFeedPostStore = create((set) => ({
  createdPost: null,

  postUpload: {
    active: false,
    progress: 0,
    status: 'uploading',
    label: '',
    error: '',
  },

  setCreatedPost: (post) => set({ createdPost: post }),

  setPostUpload: (state) =>
    set((current) => ({
      postUpload: {
        ...current.postUpload,
        ...state,
      },
    })),

  clearCreatedPost: () => set({ createdPost: null }),
}));

export default useFeedPostStore;