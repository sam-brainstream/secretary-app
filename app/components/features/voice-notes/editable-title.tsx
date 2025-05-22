import { Edit } from "lucide-react";
import React, { useState, useRef, useEffect, type ReactElement } from "react";
import { cn } from "~/lib/utils";

interface EditableProps {
  onSave: (newText: string) => void;
  children: ReactElement<{
    onClick?: () => void;
    className: string;
    children: string;
  }>;
}

/**
 * EditableTitle component allows text to be edited inline.
 * It switches between a display mode and an edit mode.
 *
 * @param {EditableProps} props - The props for the component.
 * @returns {JSX.Element} The rendered component.
 */
export default function EditableTitle({ onSave, children }: EditableProps) {
  const childElement = children as React.ReactElement<{
    className: string;
    children: string;
  }>;
  const initialText = childElement.props.children;

  // State to track if the component is in editing mode
  const [isEditing, setIsEditing] = useState(false);

  // State to track the current text value
  const [currentText, setCurrentText] = useState(initialText);

  // Ref to the input element for focusing
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Focus the input when entering editing mode
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isEditing]);

  // Update currentText when the initialText changes due to a new prop
  useEffect(() => {
    setCurrentText(initialText);
  }, [initialText]);

  /**
   * Handle the blur event on the input.
   * Exits editing mode and saves the text if it has changed.
   */
  const handleBlur = () => {
    setIsEditing(false);
    if (currentText.trim().length === 0) {
      setCurrentText("Untitled");
    }
    if (currentText !== initialText) {
      onSave(currentText);
    }
  };

  /**
   * Handle the key down event on the input.
   * Submits the text if the Enter key is pressed.
   */
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleBlur();
    }
  };

  return isEditing ? (
    <textarea
      rows={1}
      wrap="soft"
      ref={inputRef}
      value={currentText}
      onChange={(e) => setCurrentText(e.target.value)}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      className={cn(
        childElement.props.className,
        "relative focus:outline-none bg-transparent resize-none overflow-none mb-[2px]"
      )}
      placeholder={currentText.trim().length === 0 ? "Untitled" : undefined}
    />
  ) : (
    <div className="flex items-center">
      {React.cloneElement(children, {
        onClick: () => setIsEditing(true),
        children: currentText,
      })}
      <Edit
        className="size-3.5 ml-1 cursor-pointer mb-5.5 text-neutral-500 hover:text-neutral-300 active:text-neutral-600 transition-colors duration-100"
        onClick={() => {
          if (isEditing && inputRef.current) {
            inputRef.current.blur();
          } else {
            setIsEditing(true);
          }
        }}
      />
    </div>
  );
}
