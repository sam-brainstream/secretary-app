import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { Progress } from "~/components/ui/progress";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "~/components/ui/tooltip";
import { getUserUsage } from "~/services/backend/user-service";
import { useAuth } from "~/stores/use-auth";

export default function UsageMeter() {
  const { userId, accessToken } = useAuth();
  const remainingMinutes = 90;
  const navigate = useNavigate();

  const handleNavigate = () => {
    navigate("/upgrade");
  };

  const { data, refetch, isLoading } = useQuery({
    queryKey: ["userUsage", userId, accessToken],
    queryFn: () => getUserUsage(userId || "", accessToken || ""),
    enabled: !!accessToken,
  });

  const limit = 300;
  const usageInMinutes = Math.floor(data ? data / 60 : 0);
  const percentage = (usageInMinutes / 300) * 100;

  console.log("usage in minutes:", usageInMinutes);

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div
          className="flex flex-col gap-2 hover:bg-secondary p-2 rounded-lg select-none cursor-pointer"
          onClick={handleNavigate}
        >
          <div className="text-sm">
            {limit - usageInMinutes} minutes remaining
          </div>
          <div>
            <Progress value={percentage} />
          </div>
          <div className="text-xs">Resets every month</div>
        </div>
      </TooltipTrigger>
      <TooltipContent>{`${usageInMinutes} / ${limit} mins used`}</TooltipContent>
    </Tooltip>
  );
}
