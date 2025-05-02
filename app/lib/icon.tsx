import * as Icons from "lucide-react";

export function getLucideIconElement(name: string, props = {}) {
  // avoid the 'Icon' export
  if (name === "Icon") return null;

  // Clean the name by splitting by '-' and capitalizing each word
  // to fit Lucide's formatting
  const cleanedName = name
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("");

  const Component = Icons[cleanedName as keyof typeof Icons];

  if (!Component) return null;

  // @ts-expect-error TS can't infer dynamic JSX components cleanly
  return <Component {...props} />;
}
