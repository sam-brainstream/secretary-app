import { create } from "zustand";
import { z } from "zod";
import { ActionItem } from "~/types/action-item-types";

// Define the type for an action item using zod inference
type ActionItem = z.infer<typeof ActionItem>;

// Define the Zustand store
const useActionItemsStore = create<{
  actionItems: ActionItem[];
  addActionItem: (item: ActionItem) => void;
  updateActionItem: (id: string, updatedItem: Partial<ActionItem>) => void;
  removeActionItem: (id: string) => void;
  setActionItems: (items: ActionItem[]) => void;
  getActionItemsByVoiceNoteId: (voiceNoteId: string) => ActionItem[];
  getActionItem: (id: string) => ActionItem | undefined;
}>((set, get) => ({
  actionItems: [],
  addActionItem: (item) =>
    set((state) => ({ actionItems: [...state.actionItems, item] })),
  updateActionItem: (id, updatedItem) =>
    set((state) => ({
      actionItems: state.actionItems.map((item) =>
        item.id === id ? { ...item, ...updatedItem } : item
      ),
    })),
  removeActionItem: (id) =>
    set((state) => ({
      actionItems: state.actionItems.filter((item) => item.id !== id),
    })),
  setActionItems: (items) => set(() => ({ actionItems: items })),
  getActionItemsByVoiceNoteId: (voiceNoteId) =>
    get().actionItems.filter((item) => item.voice_note_id === voiceNoteId),
  getActionItem: (id) => get().actionItems.find((item) => item.id === id),
}));

export default useActionItemsStore;
