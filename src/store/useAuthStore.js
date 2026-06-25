import { create } from "zustand";

const useAuthStore = create((set) => ({
    user: null,
    token: null,

    setAuth: (userData, token) => set({ user: userData, token,}),

    setUser: (userData) => set({ user: userData, }),

    setToken:(token) => set({ token }),

    clearAuth: () => set({ user: null, token: null}),
}));


export default useAuthStore;