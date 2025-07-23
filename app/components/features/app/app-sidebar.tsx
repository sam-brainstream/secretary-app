import { useQuery } from "@tanstack/react-query";
import {
  ListTodo,
  LogOut,
  NotebookText,
  NotepadText,
  Pencil,
  Settings
} from "lucide-react";
import logo from "public/logo.webp";
import { Link, useNavigate } from "react-router";
import { Separator } from "~/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "~/components/ui/tooltip";
import { getUserSubscriptionPlan } from "~/services/backend/user-service";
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
import PremiumMeter from "./premium-meter";
import AppRecorder from "./recorder/app-recorder";
import UsageMeter from "./usage-meter";

// Menu items.
const items = [
  // {
  //   title: "Dashboard",
  //   url: "/",
  //   icon: Grid2x2,
  // },
  // {
  //   title: "New",
  //   url: "new",
  //   icon: PlusCircle,
  // },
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
    title: "Agents",
    url: "prompts",
    icon: Pencil,
  },
  {
    title: "Test",
    url: "transcription-test",
    icon: NotepadText,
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
          <SidebarGroupLabel className="text-md font-medium text-neutral-800 mb-2">
            <img className="size-9 mr-1 -ml-2" src={logo} />
            <div className="flex flex-col">
              <div>Secretary</div>
              {/* {env.VITE_BUILD_ENV === "local" && (
                <div className="font-bold text-[10px]">Localhost </div>
              )} */}
            </div>
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem key="recorder">
                <AppRecorder />
                <div className="w-[95%] flex items-center justify-center mt-2 ml-1">
                  <Separator className="w-full" />
                </div>
              </SidebarMenuItem>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <Link to={item.url} className="select-none">
                      <item.icon />
                      <span className="font-normal">{item.title}</span>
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
