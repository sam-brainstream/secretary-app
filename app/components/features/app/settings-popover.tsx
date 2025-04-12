import { Dialog, DialogContent, DialogTrigger } from "~/components/ui/dialog";

type SettingsPopoverProps = {
  children: React.ReactNode;
};

export default function SettingsPopover({ children }: SettingsPopoverProps) {
  return (
    <Dialog>
      <DialogTrigger disabled asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="min-w-[930px]">
        {/* todo clerk */}
        {/* <UserProfile appearance={{ baseTheme: dark }} /> */}
      </DialogContent>
    </Dialog>
  );
}
