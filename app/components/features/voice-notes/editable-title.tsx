import React, { useState, useRef, useEffect, type ReactElement } from "react";
import { cn } from "~/lib/utils";

interface EditableProps {
  /**
   * Callback function to save the new text.
   * @param newText - The updated text to be saved.
   */
  onSave: (newText: string) => void;

  /**
   * A single React element that represents the text to be edited.
   * This element's styling will be applied to the input when editing.
   */
  children: ReactElement;
}

/**
 * EditableTitle component allows text to be edited inline.
 * It switches between a display mode and an edit mode.
 *
 * @param {EditableProps} props - The props for the component.
 * @returns {JSX.Element} The rendered component.
 */
export default function EditableTitle({ onSave, children }: EditableProps) {
  // Extract the initial text from the children prop
  const initialText = children.props.children as string;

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
        children.props.className,
        "w-full relative focus:outline-none bg-transparent resize-none overflow-none mb-[2px]"
      )}
      style={children.props.style}
      placeholder={currentText.trim().length === 0 ? "Untitled" : undefined}
    />
  ) : (
    React.cloneElement(children, {
      onClick: () => setIsEditing(true),
      children: currentText,
    })
  );
}
