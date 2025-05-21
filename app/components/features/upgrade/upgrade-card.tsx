import { Clock, Crown, Sparkles, Star, Zap } from "lucide-react";
import { useState } from "react";
import { Button } from "~/components/ui/button";
import {
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { MagicCard } from "~/components/ui/magic-card";

export default function UpgradeCard() {
  const [isHovered, setIsHovered] = useState(false);

  const features = [
    {
      icon: Zap,
      title: "No transcription limit",
      description: "Process unlimited voice notes",
    },
    {
      icon: Star,
      title: "Auto-run prompts",
      description: "Automatically run prompts on your notes.",
    },
    {
      icon: Clock,
      title: "Unlimited action items",
      description: "Track everything important",
    },
    {
      icon: Sparkles,
      title: "Priority support",
      description: "Get help when you need it",
    },
  ];

  return (
    <MagicCard
      gradientColor="#ffe7d1"
      className="w-full bg-gradient-to-br from-orange-50 to-amber-100 max-w-md mx-auto flex flex-col shadow-xl rounded-xl overflow-hidden border border-amber-200 transition-all duration-300 hover:shadow-2xl"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Premium badge */}
      <div className="absolute top-0 right-0 bg-gradient-to-bl from-amber-500 to-orange-400 text-white px-4 py-1 text-sm font-medium rounded-bl-lg shadow-md">
        Premium
      </div>

      {/* Header section with title and pricing */}
      <CardHeader className="text-center pb-2 pt-6">
        <div className="flex items-center justify-center mb-2">
          <Crown className="h-7 w-7 text-amber-500 mr-2 animate-pulse" />
          <CardTitle className="text-3xl font-bold bg-gradient-to-r from-amber-600 to-orange-500 bg-clip-text text-transparent">
            Executive Plan
          </CardTitle>
        </div>
        <CardDescription className="text-lg text-gray-700 mt-1">
          Achieve full automation.
        </CardDescription>

        <div className="mt-6 flex items-baseline justify-center">
          <span className="text-5xl font-extrabold text-gray-900">$12</span>
          <span className="text-xl text-gray-600 ml-1">/month</span>
        </div>
      </CardHeader>

      {/* Features section with icons and descriptions */}
      <CardContent className="space-y-6 pt-4">
        <div className="space-y-0 divide-y divide-amber-200/70">
          {features.map((feature) => (
            <div className="flex items-center py-3 group hover:bg-amber-50 transition-colors px-2 rounded-lg">
              <div className="bg-gradient-to-br from-amber-100 to-orange-100 p-2 rounded-full mr-3 shadow-sm group-hover:shadow transition-all">
                <feature.icon className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <span className="font-medium text-gray-900">
                  {feature.title}
                </span>
                <p className="text-sm text-gray-600">{feature.description}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>

      {/* Footer with CTA button */}
      <CardFooter className="pt-2 pb-6 flex flex-col">
        <div
          className={`w-full transition-transform duration-300 ${
            isHovered ? "scale-105" : ""
          }`}
        >
          <Button className="w-full py-3 text-white font-medium text-lg">
            Upgrade Now
          </Button>
        </div>
        <p className="text-center text-xs text-gray-500 mt-3">
          Cancel anytime. No commitment required.
        </p>
      </CardFooter>
    </MagicCard>
  );
}
