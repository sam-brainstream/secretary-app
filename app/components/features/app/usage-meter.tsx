import { useNavigate } from "react-router";
import { Progress } from "~/components/ui/progress";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "~/components/ui/tooltip";

export default function UsageMeter() {
  const remainingMinutes = 90;
  const navigate = useNavigate();

  const handleNavigate = () => {
    navigate("/upgrade");
  };

  return (
    <TooltipProvider delayDuration={300}>
      <Tooltip>
        <TooltipTrigger asChild>
          <div
            className="flex flex-col gap-2 hover:bg-secondary p-2 rounded-lg select-none cursor-pointer"
            onClick={handleNavigate}
          >
            <div className="text-sm">{remainingMinutes} minutes remaining</div>
            <div>
              <Progress value={50} />
            </div>
            <div className="text-xs">Resets every month</div>
          </div>
        </TooltipTrigger>
        <TooltipContent>210 / 300 minutes</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
