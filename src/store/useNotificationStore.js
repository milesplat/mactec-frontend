import { create } from 'zustand';

const useNotificationStore = create((set) => ({
  unreadCount: 0,

  setUnreadCount: (count) =>
    set({ unreadCount: count }),

  decreaseUnreadCount: () =>
    set((state) => ({
      unreadCount: Math.max(0, state.unreadCount - 1),
    })),

  clearUnreadCount: () =>
    set({ unreadCount: 0 }),
}));

export default useNotificationStore;