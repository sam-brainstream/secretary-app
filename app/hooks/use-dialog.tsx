import { create } from "zustand";

type DialogState = {
  isOpen: boolean;
  onConfirmDiscard: () => void;
  onClose: () => void;
  openDialog: (onConfirmDiscard: () => void, onClose: () => void) => void;
  closeDialog: () => void;
};

export const useDialogStore = create<DialogState>((set) => ({
  isOpen: false,
  onConfirmDiscard: () => {},
  onClose: () => {},
  openDialog: (onConfirmDiscard, onClose) =>
    set({ isOpen: true, onConfirmDiscard, onClose }),
  closeDialog: () => set({ isOpen: false }),
}));
