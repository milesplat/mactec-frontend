import { create } from "zustand";

const useMessageStore = create((set) => ({
  unreadCount: 0,

  setUnreadCount: (count) =>
    set({
      unreadCount: count,
    }),

  clearUnreadCount: () =>
    set({
      unreadCount: 0,
    }),
}));

export default useMessageStore;