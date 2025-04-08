import { useState } from "react";
import { Delete, Mail, Pencil, Share2, Slack, Trash2 } from "lucide-react";
import { z } from "zod";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "~/components/ui/context-menu";
import { getBackendURL } from "~/lib/dev";
import { useVoiceNoteStore } from "~/stores/use-voice-note-store";
import { VoiceNote } from "~/types/voice-note-types";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import { Button } from "~/components/ui/button";

interface VoiceNoteContextMenuProps {
  children: React.ReactNode;
  note: z.infer<typeof VoiceNote>;
}

export function VoiceNoteContextMenu({
  children,
  note,
}: VoiceNoteContextMenuProps) {
  const { deleteNoteById } = useVoiceNoteStore();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const deleteNote = async (id: string) => {
    try {
      const response = await fetch(`${getBackendURL()}/note/${id}/delete`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error(`Failed to delete note: ${response.statusText}`);
      }

      console.log(`Note ${id} deleted successfully.`);
      deleteNoteById(id);
    } catch (error) {
      console.error("Error deleting note:", error);
    }
  };

  const handleDeleteClick = () => {
    setIsDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    deleteNote(note.id);
    setIsDialogOpen(false);
  };

  const handleCancelDelete = () => {
    setIsDialogOpen(false);
  };

  return (
    <>
      <ContextMenu>
        <ContextMenuTrigger>{children}</ContextMenuTrigger>
        <ContextMenuContent className="w-64 bg-neutral-50">
          <ContextMenuItem>
            <Pencil className="w-3 mr-1" /> Rename
          </ContextMenuItem>
          <ContextMenuSub>
            <ContextMenuSubTrigger>
              {" "}
              <Share2 className="w-3 mr-1" /> Export
            </ContextMenuSubTrigger>
            <ContextMenuSubContent className="w-48 bg-neutral-50">
              <ContextMenuItem>
                <Mail className="w-3 mr-1" /> Email
              </ContextMenuItem>
              <ContextMenuItem>
                <Slack className="w-3 mr-1" />
                Slack
              </ContextMenuItem>
            </ContextMenuSubContent>
          </ContextMenuSub>
          <ContextMenuSeparator />
          <ContextMenuItem
            className="text-red-600 rounded-md"
            onClick={() => deleteNote(note.id)}
          >
            <Trash2 className="w-3 mr-1" />
            Delete
          </ContextMenuItem>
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
