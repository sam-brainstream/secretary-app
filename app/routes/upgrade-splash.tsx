import { useEffect, useState } from "react";
import { Button } from "~/components/ui/button";
import {
  Crown,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Sparkles,
} from "lucide-react";
import { useNavigate } from "react-router";

export default function UpgradeSplash() {
  const navigate = useNavigate();
  const [showFeatures, setShowFeatures] = useState(false);
  const [animationComplete, setAnimationComplete] = useState(false);

  useEffect(() => {
    // Trigger animation completion after a delay
    const timer = setTimeout(() => {
      setAnimationComplete(true);
    }, 800);

    return () => clearTimeout(timer);
  }, []);

  const executiveFeatures = [
    "Unlimited minutes of usage",
    "Priority processing",
    "Advanced AI capabilities",
    "Premium support",
    "Early access to new features",
  ];

  return (
    <div className="w-full h-screen flex flex-col items-center justify-center bg-gradient-to-b from-white to-amber-50 p-6">
      <div className="max-w-2xl w-full flex flex-col items-center">
        {/* Animated success indicator */}
        <div
          className={`transform transition-all duration-700 ${
            animationComplete ? "scale-100 opacity-100" : "scale-50 opacity-0"
          }`}
        >
          <div className="h-24 w-24 rounded-full bg-gradient-to-r from-amber-100 to-yellow-100 flex items-center justify-center mb-6 shadow-lg">
            <Crown className="h-12 w-12 text-amber-500" />
          </div>
        </div>

        {/* Main content */}
        <div
          className={`text-center transition-all duration-500 delay-300 transform ${
            animationComplete
              ? "translate-y-0 opacity-100"
              : "translate-y-10 opacity-0"
          }`}
        >
          <h1 className="text-4xl font-bold mb-2 text-amber-800">
            Welcome to Executive!
          </h1>
          <div className="flex items-center justify-center gap-2 mb-6">
            <Sparkles className="h-5 w-5 text-amber-400" />
            <p className="text-xl text-gray-700">Your upgrade was successful</p>
            <Sparkles className="h-5 w-5 text-amber-400" />
          </div>

          {/* Features section with expand/collapse */}
          <div className="bg-white rounded-xl shadow-md p-6 mb-8 w-full">
            <div
              className="flex items-center justify-between cursor-pointer"
              onClick={() => setShowFeatures(!showFeatures)}
              aria-expanded={showFeatures}
              aria-controls="features-content"
            >
              <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-500" />
                Your Executive Benefits
              </h2>
              {showFeatures ? (
                <ChevronUp className="h-5 w-5 text-gray-500 transform transition-transform duration-300" />
              ) : (
                <ChevronDown className="h-5 w-5 text-gray-500 transform transition-transform duration-300" />
              )}
            </div>

            <div
              id="features-content"
              className={`overflow-hidden transition-all duration-500 ease-in-out ${
                showFeatures ? "max-h-96 mt-4" : "max-h-0"
              }`}
            >
              <ul className="space-y-3">
                {executiveFeatures.map((feature, index) => (
                  <li key={index} className="flex items-center gap-2">
                    <div className="h-6 w-6 rounded-full bg-amber-100 flex items-center justify-center">
                      <CheckCircle className="h-4 w-4 text-amber-600" />
                    </div>
                    <span className="text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              variant="outline"
              onClick={() => navigate("/")}
              className="border-amber-300 text-amber-700 hover:bg-amber-50 px-8 py-2 rounded-lg transition-all duration-200"
            >
              Go to Dashboard
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
