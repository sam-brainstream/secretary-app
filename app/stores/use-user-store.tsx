import { z } from "zod";
import { User } from "../types/user-types";
import { create } from "zustand";

type UserState = {
  user: z.infer<typeof User> | null;
  setUser: (user: z.infer<typeof User>) => void;
  clearUser: () => void;
  setCreatedAt: (createdAt: Date) => void;
  setEmail: (email: string) => void;
  setFirstName: (firstName: string) => void;
  setLastLogin: (lastLogin: Date) => void;
  setLastName: (lastName: string) => void;
  setPrompts: (prompts: string[]) => void;
  setSubscriptionDetails: (subscriptionDetails: any) => void;
  setReferralCode: (referralCode: string) => void;
};

const useUserStore = create<UserState>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
  clearUser: () => set({ user: null }),
  setCreatedAt: (createdAt) =>
    set((state) =>
      state.user ? { user: { ...state.user, created_at: createdAt } } : state
    ),
  setEmail: (email) =>
    set((state) => (state.user ? { user: { ...state.user, email } } : state)),
  setFirstName: (firstName) =>
    set((state) =>
      state.user ? { user: { ...state.user, first_name: firstName } } : state
    ),
  setLastLogin: (lastLogin) =>
    set((state) =>
      state.user ? { user: { ...state.user, last_login: lastLogin } } : state
    ),
  setLastName: (lastName) =>
    set((state) =>
      state.user ? { user: { ...state.user, last_name: lastName } } : state
    ),
  setPrompts: (prompts) =>
    set((state) => (state.user ? { user: { ...state.user, prompts } } : state)),
  setSubscriptionDetails: (subscriptionDetails) =>
    set((state) =>
      state.user
        ? { user: { ...state.user, subscription_details: subscriptionDetails } }
        : state
    ),
  setReferralCode: (referralCode) =>
    set((state) =>
      state.user
        ? { user: { ...state.user, referral_code: referralCode } }
        : state
    ),
}));

export default useUserStore;
