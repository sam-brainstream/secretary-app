import { AppHeader } from "~/components/features/app/header/app-header";
import PromptSelector from "~/components/features/prompts/prompt-selector";

export default function NotesPage() {
  return (
    <div>
      <AppHeader>All Prompts</AppHeader>
      <PromptSelector />
    </div>
  );
}
