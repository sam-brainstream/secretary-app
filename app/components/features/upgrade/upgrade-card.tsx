import { Check } from "lucide-react";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "~/components/ui/card";
import { MagicCard } from "~/components/ui/magic-card";
import { RainbowButton } from "~/components/ui/rainbow-button";

export default function UpgradeCard() {
  return (
    <MagicCard
      gradientColor="#dedede"
      className="w-full max-w-md mx-auto flex flex-col translate-y-3/4"
    >
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-bold">
          Upgrade to Executive
        </CardTitle>
        <CardDescription>Get access to exclusive features.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center">
            <Check className="mr-2 h-4 w-4 text-green-500 dark:text-green-900" />
            <span>No transcription limit</span>
          </div>
          <div className="flex items-center">
            <Check className="mr-2 h-4 w-4 text-green-50 dark:text-green-900" />
            <span>Automated prompts</span>
          </div>
          <div className="flex items-center">
            <Check className="mr-2 h-4 w-4 text-green-500 dark:text-green-900" />
            <span>Unlimited action items</span>
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <RainbowButton className="w-full text-primary-foreground hover:scale-105 active:scale-95 transition">
          Upgrade Now for $5
        </RainbowButton>
      </CardFooter>
    </MagicCard>
  );
}
