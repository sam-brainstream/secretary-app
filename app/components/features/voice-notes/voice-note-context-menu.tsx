import { useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import { z } from "zod";
import { Button } from "~/components/ui/button";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "~/components/ui/context-menu";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import { deleteNote } from "~/services/backend/note-service";
import { useAuth } from "~/stores/use-auth";
import { useVoiceNoteStore } from "~/stores/use-voice-note-store";
import { VoiceNote } from "~/types/voice-note-types";

interface VoiceNoteContextMenuProps {
  children: React.ReactNode;
  note: z.infer<typeof VoiceNote>;
}

export function VoiceNoteContextMenu({
  children,
  note,
}: VoiceNoteContextMenuProps) {
  const { userId, accessToken } = useAuth();
  const { setVoiceNote } = useVoiceNoteStore();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const queryClient = useQueryClient();

  const handleDeleteClick = () => {
    setIsDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    await deleteNote(note.id, accessToken || "");
    queryClient.invalidateQueries({ queryKey: ["notes", userId, accessToken] });
    setIsDialogOpen(false);
  };

  const handleCancelDelete = () => {
    setIsDialogOpen(false);
  };

  const handleDelete = async () => {
    await deleteNote(note.id, accessToken || "");
    queryClient.invalidateQueries({ queryKey: ["notes", userId, accessToken] });
  };

  const menuItems = [
    {
      icon: Trash2,
      label: "Delete",
      className: "text-red-600 rounded-md",
      onClick: handleDelete,
    },
  ];

  return (
    <>
      <ContextMenu onOpenChange={() => setVoiceNote(note)}>
        <ContextMenuTrigger>{children}</ContextMenuTrigger>
        <ContextMenuContent className="w-64 bg-neutral-50">
          {menuItems.map((item, index) => (
            <ContextMenuItem
              key={index}
              className={item.className}
              onClick={item.onClick}
            >
              <item.icon className="w-3 mr-1" /> {item.label}
            </ContextMenuItem>
          ))}
        </ContextMenuContent>
      </ContextMenu>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete "{note.title}"?</DialogTitle>
          </DialogHeader>
          <DialogFooter>
            <Button variant="destructive" onClick={handleConfirmDelete}>
              Delete
            </Button>
            <Button onClick={handleCancelDelete}>Cancel</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
