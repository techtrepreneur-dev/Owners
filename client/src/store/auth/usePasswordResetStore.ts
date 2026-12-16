import { create } from "zustand";

// Carries the email and the reset token between the forget-password steps
// (forget-password -> verify-password-otp -> change-password). Kept in memory only:
// a refresh starts the reset over.
type PasswordResetState = {
  email: string | null;
  resetToken: string | null;
  setEmail: (email: string) => void;
  setResetToken: (resetToken: string) => void;
  clear: () => void;
};

export const usePasswordResetStore = create<PasswordResetState>((set) => ({
  email: null,
  resetToken: null,
  setEmail: (email) => set({ email, resetToken: null }),
  setResetToken: (resetToken) => set({ resetToken }),
  clear: () => set({ email: null, resetToken: null }),
}));
