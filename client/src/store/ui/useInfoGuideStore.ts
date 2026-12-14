import { create } from "zustand";

// The "Info" switch in the navbar: shows or hides the help notes on application cards and tables.
type InfoGuideState = {
  isInfoOn: boolean;
  toggleInfo: () => void;
};

export const useInfoGuideStore = create<InfoGuideState>((set) => ({
  isInfoOn: true,
  toggleInfo: () => set((state) => ({ isInfoOn: !state.isInfoOn })),
}));
