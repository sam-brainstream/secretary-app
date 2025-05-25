import { Button } from "~/components/ui/button";
import type { ButtonHTMLAttributes } from "react";
import { useState } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

interface SaveButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  saveMethod: () => Promise<any>;
  successMessage?: string;
  errorMessage?: string;
}

export default function SaveButton({
  saveMethod,
  successMessage = "Changes saved successfully.",
  errorMessage = "Failed to save changes.",
  ...props
}: SaveButtonProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleClick = async () => {
    try {
      setIsLoading(true);
      await saveMethod();
      toast.success(successMessage);
    } catch (error) {
      console.error("Error saving changes:", error);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      onClick={handleClick}
      disabled={isLoading || props.disabled}
      {...props}
    >
      {isLoading ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Saving...
        </>
      ) : (
        "Save changes"
      )}
    </Button>
  );
}
