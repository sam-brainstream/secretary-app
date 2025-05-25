import { Button } from "~/components/ui/button";
import type { ButtonHTMLAttributes } from "react";

interface SaveButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  saveMethod: () => void;
}

export default function SaveButton({ saveMethod, ...props }: SaveButtonProps) {
  return (
    <Button onClick={saveMethod} {...props}>
      Save changes
    </Button>
  );
}
