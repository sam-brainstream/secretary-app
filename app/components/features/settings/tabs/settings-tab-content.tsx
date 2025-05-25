import { TabsContent } from "@radix-ui/react-tabs";

interface SettingsTabContentProps {
  children: React.ReactNode;
  description: string;
  title: string;
  value: string;
}

export default function SettingsTabContent({
  children,
  title,
  description,
  value,
}: SettingsTabContentProps) {
  return (
    <TabsContent value={value} className="flex flex-col mt-4">
      <div className="text-md font-semibold">{title}</div>
      <div className="text-sm font-normal text-gray-500">{description}</div>
      <div className="flex flex-col mt-4 gap-4">{children}</div>
    </TabsContent>
  );
}
