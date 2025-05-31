import HeaderRecorder from "./header-recorder";

type AppHeaderProps = {
  children: React.ReactNode;
};

export function AppHeader({ children }: AppHeaderProps) {
  return (
    <header className="py-2 px-4 flex items-center justify-between select-none text-md sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 dark:border-border">
      {children}
      <HeaderRecorder />
    </header>
  );
}
