// CategoryList.tsx
import { Button } from "~/components/ui/button";
import { ScrollArea } from "~/components/ui/scroll-area";

interface CategoryListProps {
  categories: string[];
  selectedCategoryIndex: number;
  onCategoryChange: (index: number) => void;
}

export function CategoryList({
  categories,
  selectedCategoryIndex,
  onCategoryChange,
}: CategoryListProps) {
  return (
    <div className="w-full md:w-1/3 space-y-2">
      <h3 className="text-lg font-semibold mb-2">Categories</h3>
      <ScrollArea className="h-[400px] rounded-md border">
        {categories.map((category, index) => (
          <Button
            key={category}
            variant={selectedCategoryIndex === index ? "secondary" : "ghost"}
            className="w-full justify-start"
            onClick={() => onCategoryChange(index)}
          >
            {category}
          </Button>
        ))}
      </ScrollArea>
    </div>
  );
}
