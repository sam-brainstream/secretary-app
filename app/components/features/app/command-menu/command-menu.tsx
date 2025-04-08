import {
  CreditCard,
  ListTodo,
  Mic,
  NotepadText,
  Pencil,
  Search,
  Settings,
  User,
} from "lucide-react";
import * as React from "react";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "~/components/ui/command";
import "./module.index.css";
import { useNavigate } from "@remix-run/react";

export default function CommandMenu() {
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const navigate = useNavigate();

  const handleNavigate = (path: string) => {
    navigate(path);
    setOpen(false);
  };

  const handleNewRecording = () => handleNavigate("/new");
  const handleActionItems = () => handleNavigate("/actions");
  const handlePrompts = () => handleNavigate("/prompts");
  const handleNotes = () => handleNavigate("/notes");

  const handleSearch = () => {};

  const handleSearchNotes = () => {};

  const handleProfile = () => {};

  const handleBilling = () => {};

  const handleSettings = () => {};

  return (
    <>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Type a command or ask a question..." />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Suggestions">
            <CommandItem onSelect={handleNewRecording}>
              <Mic className="mr-2" />
              New Recording
            </CommandItem>
            <CommandItem onSelect={handleActionItems}>
              <ListTodo className="mr-2" />
              <span>Action Items</span>
            </CommandItem>
            <CommandItem onSelect={handlePrompts}>
              <Pencil className="mr-2" />
              <span>Prompts</span>
            </CommandItem>
            <CommandItem>
              <Search className="mr-2" />
              <span>Search</span>
            </CommandItem>
            <CommandItem onSelect={handleNotes}>
              <NotepadText className="mr-2" />
              <span>Notes</span>
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Settings">
            <CommandItem>
              <User className="mr-2" />
              <span>Profile</span>
              <CommandShortcut>⌘P</CommandShortcut>
            </CommandItem>
            <CommandItem>
              <CreditCard className="mr-2" />
              <span>Billing</span>
              <CommandShortcut>⌘B</CommandShortcut>
            </CommandItem>
            <CommandItem>
              <Settings className="mr-2" />
              <span>Settings</span>
              <CommandShortcut>⌘S</CommandShortcut>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
}
