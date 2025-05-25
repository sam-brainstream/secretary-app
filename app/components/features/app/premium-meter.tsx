import { Crown, Sparkles } from "lucide-react";

export default function PremiumMeter() {
  return (
    <div className="flex items-center justify-between bg-gradient-to-r from-amber-50 to-yellow-50 hover:from-amber-100 hover:to-yellow-100 p-3 rounded-lg select-none transition-all duration-500 mb-2">
      <div className="flex items-center gap-1.5">
        <span className="text-sm font-medium text-amber-800 dark:text-amber-300">
          Executive
        </span>
      </div>
      <Crown className="h-4 w-4 text-amber-400" />
    </div>
  );
}
