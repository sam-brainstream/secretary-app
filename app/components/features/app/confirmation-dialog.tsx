import { Button } from "~/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import { useDialogStore } from "~/hooks/use-dialog";

export function ConfirmationDialog() {
  const { isOpen, onConfirmDiscard, onClose, closeDialog } = useDialogStore();

  return (
    <Dialog open={isOpen} onOpenChange={closeDialog}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            Are you sure you want to discard your recording?
          </DialogTitle>
          <DialogDescription></DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <Button variant="destructive" onClick={onConfirmDiscard}>
            Discard
          </Button>
          <Button onClick={closeDialog}>Keep</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
