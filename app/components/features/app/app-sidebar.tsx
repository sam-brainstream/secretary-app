import env from "env";
import {
  LayoutDashboard,
  ListTodo,
  LogOut,
  NotebookText,
  Pencil,
  PlusCircle,
  Settings,
  User,
} from "lucide-react";
import { Link, useNavigate } from "react-router";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "~/components/ui/tooltip";
import { useAuth } from "~/stores/use-auth";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "../../ui/sidebar";
import UsageMeter from "./usage-meter";
import { Button } from "~/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { getUserSubscriptionPlan } from "~/services/backend/user-service";
import PremiumMeter from "./premium-meter";

// Menu items.
const items = [
  {
    title: "Smashboard",
    url: "/",
    icon: LayoutDashboard,
  },
  {
    title: "New",
    url: "new",
    icon: PlusCircle,
  },
  {
    title: "Notes",
    url: "notes",
    icon: NotebookText,
  },
  {
    title: "Action Items",
    url: "actions",
    icon: ListTodo,
  },
  {
    title: "Prompts",
    url: "prompts",
    icon: Pencil,
  },
];

export function AppSidebar() {
  const { accessToken, isSignedIn, signOut } = useAuth();
  const navigate = useNavigate();
  const { data, refetch, isLoading } = useQuery({
    queryKey: ["userSubscription", accessToken],
    queryFn: () => getUserSubscriptionPlan(accessToken || ""),
    enabled: !!accessToken,
  });

  function handleSignOut() {
    signOut();
    navigate("/sign-in");
  }

  const options = [
    {
      icon: User,
      tooltip: "Profile",
      action: () => navigate("/profile"),
    },
    {
      icon: Settings,
      tooltip: "Settings",
      url: "settings",
      action: () => navigate("/settings"),
    },
    {
      icon: LogOut,
      tooltip: "Sign Out",
      action: () => handleSignOut(),
    },
  ];

  if (!isSignedIn) {
    return <></>;
  }

  return (
    <Sidebar className="z-50">
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>
            {/* <img className="w-5 h-5 mr-2" src={logo} /> */}
            Secretary{" "}
            {env.VITE_BUILD_ENV === "local" && (
              <>
                {" "}
                <div className="font-bold ml-1 text-[10px]">Localhost </div>
              </>
            )}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <Link to={item.url} className="select-none">
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarGroupContent className="flex flex-row">
            {options.map((option) => {
              return (
                <Tooltip key={option.tooltip}>
                  <TooltipTrigger asChild>
                    <SidebarMenuItem>
                      <SidebarMenuButton
                        asChild
                        className="cursor-pointer"
                        onClick={option.action}
                      >
                        <option.icon />
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  </TooltipTrigger>
                  <TooltipContent>{option.tooltip}</TooltipContent>
                </Tooltip>
              );
            })}
          </SidebarGroupContent>

          {data === "EXECUTIVE" ? <PremiumMeter /> : <UsageMeter />}
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
