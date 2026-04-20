import { create } from 'zustand';

interface UIState {
  isChatOpen: boolean;
  setIsChatOpen: (isOpen: boolean) => void;
  isScrolled: boolean;
  setIsScrolled: (isScrolled: boolean) => void;
  isMenuOpen: boolean;
  setIsMenuOpen: (isOpen: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  isChatOpen: false,
  setIsChatOpen: (isOpen) => set({ isChatOpen: isOpen }),
  isScrolled: false,
  setIsScrolled: (isScrolled) => set({ isScrolled }),
  isMenuOpen: false,
  setIsMenuOpen: (isOpen) => set({ isMenuOpen: isOpen }),
}));
